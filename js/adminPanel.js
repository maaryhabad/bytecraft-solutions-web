/**
 * ByteCraft Solutions — Painel Admin de Telemetria e Exportação
 *
 * Acesso via Terminal Admin físico no escritório 3D ou atalho Alt + Shift + P (Ctrl + Alt + P).
 * Consulta dados autenticados via X-Admin-Key no Cloudflare Worker + D1,
 * com suporte a fallback/mescla com dados locais do navegador (localStorage).
 */

import { APP_CONFIG, getWorkerBaseUrl, setWorkerBaseUrlOverride } from './config.js';
import { computeAnalyticsKpis } from './telemetry.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDuration(ms) {
  if (!ms || ms <= 0) return '0s';
  const totalSec = Math.round(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return min > 0 ? `${min}min ${sec}s` : `${sec}s`;
}

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

function escapeCsvCell(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export class AdminPanel {
  constructor(modalRootEl, telemetry, onClose) {
    this.root = modalRootEl;
    this.telemetry = telemetry;
    this.onClose = onClose || (() => {});

    this.isOpen = false;
    this.adminKey = '';
    this.mode = 'locked'; // 'locked' | 'remote_merged' | 'local_only'
    this.activeTab = 'overview'; // 'overview' | 'sessions' | 'events'
    this.statusMessage = '';
    this.statusTone = 'info';

    this.dataset = {
      sessions: [],
      events: [],
      kpis: null,
      remoteConnected: false,
      lastLoadedAt: null,
    };

    this.filters = {
      source: 'all',
      fase: '',
      etapa: '',
      tipoEvento: '',
      categoriaErro: '',
      search: '',
    };
  }

  open() {
    this.isOpen = true;
    this.root.classList.remove('hidden');
    this.root.setAttribute('aria-hidden', 'false');
    this.render();
  }

  close() {
    this.isOpen = false;
    this.root.classList.add('hidden');
    this.root.setAttribute('aria-hidden', 'true');
    this.onClose();
  }

  setStatus(message, tone = 'info') {
    this.statusMessage = message;
    this.statusTone = tone;
    const banner = this.root.querySelector('#admin-status-banner');
    if (banner) {
      banner.className = `admin-banner tone-${tone}`;
      banner.textContent = message;
      banner.classList.toggle('hidden', !message);
    }
  }

  async connectRemoteAndLoad(workerUrlInput, adminKeyInput) {
    const cleanedUrl = (workerUrlInput || '').trim().replace(/\/+$/, '');
    const key = (adminKeyInput || '').trim();

    if (cleanedUrl !== getWorkerBaseUrl()) {
      setWorkerBaseUrlOverride(cleanedUrl);
    }

    if (!cleanedUrl) {
      this.setStatus(
        'Informe a URL do Cloudflare Worker ou clique em "Abrir Modo Local (Offline)".',
        'warning'
      );
      return;
    }
    if (!key) {
      this.setStatus(
        'Informe a chave administrativa (X-Admin-Key) configurada no Worker.',
        'warning'
      );
      return;
    }

    this.adminKey = key;
    this.setStatus('Consultando métricas no Cloudflare D1...', 'info');

    try {
      // Tenta primeiro sincronizar eventos pendentes locais antes de ler do D1
      await this.telemetry.flushQueue();

      const response = await fetch(`${cleanedUrl}${APP_CONFIG.endpoints.metrics}?limit=1000`, {
        method: 'GET',
        headers: { 'X-Admin-Key': this.adminKey },
      });

      if (response.status === 401 || response.status === 503) {
        let serverMsg = '';
        try {
          const errJson = await response.json();
          serverMsg = errJson?.error || '';
        } catch {
          // Ignora erro ao ler resposta
        }
        this.setStatus(
          serverMsg ||
            'Chave admin inválida (HTTP 401). Verifique o segredo ADMIN_KEY no Cloudflare Worker.',
          'error'
        );
        return;
      }

      if (!response.ok) {
        throw new Error(`Erro HTTP ${response.status}`);
      }

      const remoteData = await response.json();
      this.mergeAndStoreDataset(remoteData.sessions || [], remoteData.events || [], true);
      this.mode = 'remote_merged';
      this.setStatus(
        `Conectado ao Cloudflare D1 (${remoteData.sessions?.length || 0} sessões remotas + mescla local).`,
        'success'
      );
      this.render();
    } catch (err) {
      this.setStatus(
        `Não foi possível conectar ao Worker (${err.message}). Você pode abrir o Modo Local (fallback) para visualizar os dados salvos neste navegador.`,
        'error'
      );
    }
  }

  loadLocalOnly() {
    this.mergeAndStoreDataset([], [], false);
    this.mode = 'local_only';
    this.setStatus(
      'Modo Local ativo: exibindo dados salvos no localStorage deste navegador.',
      'warning'
    );
    this.render();
  }

  mergeAndStoreDataset(remoteSessions, remoteEvents, remoteConnected) {
    const local = this.telemetry.getLocalSnapshot();

    // Mescla sessões (D1 tem prioridade; local complementa caso ainda não sincronizado)
    const sessionMap = new Map();
    for (const s of local.sessions) {
      sessionMap.set(s.sessionId, { ...s, source: 'local_storage' });
    }
    for (const s of remoteSessions) {
      const prev = sessionMap.get(s.sessionId);
      sessionMap.set(s.sessionId, {
        ...(prev || {}),
        ...s,
        source: 'cloudflare_d1',
      });
    }

    // Mescla eventos com deduplicação por eventId
    const eventMap = new Map();
    for (const ev of local.events) {
      eventMap.set(ev.eventId, { ...ev, source: 'local_storage' });
    }
    for (const ev of remoteEvents) {
      eventMap.set(ev.eventId, { ...ev, source: 'cloudflare_d1' });
    }

    const sessions = [...sessionMap.values()].sort((a, b) =>
      String(b.startedAt || '').localeCompare(String(a.startedAt || ''))
    );
    const events = [...eventMap.values()].sort((a, b) =>
      String(b.timestamp || '').localeCompare(String(a.timestamp || ''))
    );

    this.dataset = {
      sessions,
      events,
      kpis: computeAnalyticsKpis(sessions, events),
      remoteConnected,
      lastLoadedAt: new Date().toISOString(),
    };
  }

  getFilteredData() {
    const { source, fase, etapa, tipoEvento, categoriaErro, search } = this.filters;
    const q = (search || '').trim().toLowerCase();

    const filteredEvents = this.dataset.events.filter((ev) => {
      if (source !== 'all' && ev.source !== source) return false;
      if (fase && ev.fase !== fase) return false;
      if (etapa && ev.etapa !== etapa) return false;
      if (tipoEvento && ev.tipoEvento !== tipoEvento) return false;
      if (categoriaErro && ev.categoriaErro !== categoriaErro) return false;
      if (q) {
        const hay =
          `${ev.sessionId} ${ev.fase || ''} ${ev.etapa} ${ev.tipoEvento} ${ev.categoriaErro || ''} ${ev.descricaoErro || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const filteredSessions = this.dataset.sessions.filter((s) => {
      if (source !== 'all' && s.source !== source) return false;
      if (q) {
        const hay = `${s.sessionId} ${s.origin || ''} ${s.fase || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return {
      sessions: filteredSessions,
      events: filteredEvents,
      kpis: computeAnalyticsKpis(filteredSessions, filteredEvents),
    };
  }

  buildTxtReport(filtered) {
    const k = filtered.kpis;
    const lines = [
      '====================================================================',
      'BYTECRAFT SOLUTIONS — RELATÓRIO DE ANÁLISE (ATIVIDADE EXTENSIONISTA III)',
      '====================================================================',
      `Gerado em: ${new Date().toISOString()}`,
      `Modo de coleta: ${this.dataset.remoteConnected ? 'Cloudflare D1 + Mescla Local' : 'Local (localStorage)'}`,
      `Filtros ativos: origem=${this.filters.source}, fase=${this.filters.fase || 'todas'}, etapa=${this.filters.etapa || 'todas'}, evento=${this.filters.tipoEvento || 'todos'}`,
      '',
      '1. INDICADORES CONSOLIDADOS (KPIs)',
      `   - Sessões registradas: ${k.totalSessions}`,
      `   - Sessões que concluíram ao menos 1 fase: ${k.completedSessions} (${k.phaseCompletionRate}%)`,
      `   - Total de eventos analisados: ${k.totalEvents}`,
      `   - Tempo médio por sessão: ${formatDuration(k.avgSessionDurationMs)}`,
      `   - Dicas abertas no Caderno: ${k.totalHints} (média ${k.avgHintsPerSession} por sessão)`,
      `   - Tempo médio de validação (validationMs): ${k.avgValidationMs} ms`,
      `   - Uso de acessibilidade: ${k.accessibility.anyAccessibilitySessions} sessões (${k.accessibility.usageRate}%)`,
      `     * Alto contraste: ${k.accessibility.highContrastSessions} sessões`,
      `     * Aumento de fonte: ${k.accessibility.largeFontSessions} sessões`,
      '',
      '2. MÉTRICAS POR FASE',
    ];

    for (const ph of k.phaseMetrics || []) {
      lines.push(
        `   - ${ph.title}: conclusão ${ph.completionRate}% (${ph.completedSessions}/${ph.activeSessions} sessões) | erros: ${ph.errorsCount} | dicas: ${ph.hintsCount}`
      );
    }

    lines.push('', '3. MÉTRICAS POR ETAPA (CONSOLIDADO)');
    for (const st of k.stageMetrics) {
      lines.push(
        `   - ${st.label}: conclusão ${st.completionRate}% (${st.completedSessions} conclusões) | ` +
          `tentativas médias até acerto: ${st.avgAttemptsToSuccess} | erros: ${st.errorsCount} | ` +
          `dicas: ${st.hintsCount} | tempo médio: ${formatDuration(st.avgDurationMs)}`
      );
    }

    lines.push('', '4. CATEGORIAS DE ERROS PEDAGÓGICOS');
    for (const [cat, count] of Object.entries(k.errorDistribution)) {
      lines.push(`   - ${APP_CONFIG.errorCategories[cat] || cat}: ${count}`);
    }

    lines.push('', '====================================================================');
    return lines.join('\n');
  }

  buildCsvContent(events) {
    const headers = [
      'eventId',
      'sessionId',
      'timestamp',
      'fase',
      'etapa',
      'tipoEvento',
      'sucesso',
      'tentativaNum',
      'categoriaErro',
      'descricaoErro',
      'dicaNivel',
      'stageDurationMs',
      'sessionDurationMs',
      'validationMs',
      'accessibilityHighContrast',
      'accessibilityLargeFont',
      'isTest',
      'source',
    ];
    const rows = [headers.join(',')];
    for (const ev of events) {
      rows.push(headers.map((h) => escapeCsvCell(ev[h])).join(','));
    }
    return `\uFEFF${rows.join('\n')}`;
  }

  triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async copySummaryTxt() {
    const filtered = this.getFilteredData();
    const txt = this.buildTxtReport(filtered);
    try {
      await navigator.clipboard.writeText(txt);
      this.setStatus('Resumo (.txt) copiado para a área de transferência!', 'success');
    } catch {
      this.setStatus(
        'Não foi possível acessar a área de transferência automaticamente. Use "Baixar Relatório (.txt)".',
        'warning'
      );
    }
  }

  async clearTestData() {
    const confirmed = window.confirm(
      'Deseja limpar os DADOS DE TESTE? Isso apagará registros locais no navegador e, se conectado ao Cloudflare D1, removerá as sessões marcadas como teste (localhost / ?test=1).'
    );
    if (!confirmed) return;

    this.telemetry.clearLocalData(true);

    if (this.dataset.remoteConnected && this.adminKey) {
      const workerUrl = getWorkerBaseUrl();
      try {
        const res = await fetch(`${workerUrl}${APP_CONFIG.endpoints.adminData}?scope=test`, {
          method: 'DELETE',
          headers: { 'X-Admin-Key': this.adminKey },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result = await res.json();
        await this.connectRemoteAndLoad(workerUrl, this.adminKey);
        this.setStatus(
          `Dados de teste limpos! Removidos ${result.deletedSessions || 0} sessões e ${result.deletedEvents || 0} eventos de teste do D1 (+ dados locais).`,
          'success'
        );
        return;
      } catch (err) {
        this.setStatus(
          `Dados locais limpos, mas houve erro ao limpar no D1: ${err.message}`,
          'warning'
        );
      }
    } else {
      this.loadLocalOnly();
      this.setStatus('Dados locais de teste limpos com sucesso.', 'success');
    }
  }

  render() {
    if (!this.isOpen) return;

    const syncStatus = this.telemetry.getSyncStatus();

    if (this.mode === 'locked') {
      this.root.innerHTML = `
        <div class="modal-card admin-modal admin-auth-card" role="dialog" aria-modal="true" aria-labelledby="admin-auth-title">
          <header class="modal-header">
            <div>
              <p class="modal-kicker">Acesso Restrito • Atividade Extensionista III</p>
              <h2 id="admin-auth-title">Painel Admin — Telemetria ByteCraft</h2>
            </div>
            <button type="button" class="icon-btn" id="admin-close-btn" aria-label="Fechar Painel Admin">✕</button>
          </header>

          <div class="modal-body">
            <div id="admin-status-banner" class="admin-banner tone-${this.statusTone} ${this.statusMessage ? '' : 'hidden'}">${escapeHtml(this.statusMessage)}</div>

            <p class="admin-intro">
              Consulte métricas consolidadas do <strong>Cloudflare D1</strong> informando a chave administrativa (<code>X-Admin-Key</code>), ou abra o <strong>Modo Local</strong> para inspecionar os dados capturados neste navegador.
            </p>

            <form id="admin-auth-form" class="admin-auth-form">
              <label class="field-group">
                <span>URL do Cloudflare Worker</span>
                <input
                  type="url"
                  id="admin-worker-url"
                  placeholder="https://bytecraft-telemetry.seu-subdominio.workers.dev"
                  value="${escapeHtml(syncStatus.workerUrl)}"
                />
                <small>Configurado por padrão em <code>js/config.js</code> (pode ser ajustado aqui para testes).</small>
              </label>

              <label class="field-group">
                <span>Chave Administrativa (X-Admin-Key)</span>
                <input
                  type="password"
                  id="admin-key-input"
                  placeholder="Digite sua ADMIN_KEY"
                  autocomplete="off"
                  value="${escapeHtml(this.adminKey)}"
                />
              </label>

              <div class="admin-auth-actions">
                <button type="submit" class="btn btn-primary">Conectar ao Cloudflare D1</button>
                <button type="button" id="admin-local-only-btn" class="btn btn-secondary">Abrir Modo Local (Offline)</button>
              </div>
            </form>

            <div class="admin-sync-note">
              <span>Sessão atual: <code>${escapeHtml(syncStatus.sessionId)}</code></span>
              <span>Fila local pendente: <strong>${syncStatus.pendingCount}</strong> evento(s)</span>
            </div>
          </div>
        </div>
      `;

      this.root.querySelector('#admin-close-btn').addEventListener('click', () => this.close());
      this.root.querySelector('#admin-auth-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const url = this.root.querySelector('#admin-worker-url').value;
        const key = this.root.querySelector('#admin-key-input').value;
        this.connectRemoteAndLoad(url, key);
      });
      this.root.querySelector('#admin-local-only-btn').addEventListener('click', () => {
        this.loadLocalOnly();
      });
      return;
    }

    const filtered = this.getFilteredData();
    const k = filtered.kpis;
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

    const maxErrors = Math.max(1, ...Object.values(k.errorDistribution));

    this.root.innerHTML = `
      <div class="modal-card admin-modal admin-dashboard" role="dialog" aria-modal="true" aria-labelledby="admin-dash-title">
        <header class="modal-header">
          <div>
            <p class="modal-kicker">
              ${this.dataset.remoteConnected ? 'Cloudflare D1 + Mescla Local' : 'Modo Local (localStorage)'}
              • Atualizado às ${formatDateTime(this.dataset.lastLoadedAt)}
            </p>
            <h2 id="admin-dash-title">Painel Admin — Métricas Pedagógicas</h2>
          </div>
          <div class="admin-header-tools">
            <button type="button" class="btn btn-ghost btn-sm" id="admin-refresh-btn">Atualizar</button>
            <button type="button" class="btn btn-ghost btn-sm" id="admin-lock-btn">Trocar Chave</button>
            <button type="button" class="icon-btn" id="admin-close-btn" aria-label="Fechar Painel Admin">✕</button>
          </div>
        </header>

        <div class="modal-body admin-body">
          <div id="admin-status-banner" class="admin-banner tone-${this.statusTone} ${this.statusMessage ? '' : 'hidden'}">${escapeHtml(this.statusMessage)}</div>

          <div class="admin-toolbar">
            <div class="admin-actions-row">
              <button type="button" class="btn btn-primary btn-sm" id="btn-export-txt">Baixar Relatório (.txt)</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-export-csv">Baixar Dados (.csv)</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-export-json">Baixar Backup (.json)</button>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-copy-txt">Copiar Resumo (.txt)</button>
              <button type="button" class="btn btn-danger btn-sm" id="btn-clear-test">Limpar Dados de Teste</button>
            </div>

            <div class="admin-filters-grid">
              <select id="filter-source" aria-label="Filtrar origem">
                <option value="all" ${this.filters.source === 'all' ? 'selected' : ''}>Origem: Todas</option>
                <option value="cloudflare_d1" ${this.filters.source === 'cloudflare_d1' ? 'selected' : ''}>Cloudflare D1</option>
                <option value="local_storage" ${this.filters.source === 'local_storage' ? 'selected' : ''}>LocalStorage</option>
              </select>

              <select id="filter-fase" aria-label="Filtrar fase">
                <option value="">Fase: Todas</option>
                ${APP_CONFIG.phases
                  .map(
                    (ph) =>
                      `<option value="${ph.id}" ${this.filters.fase === ph.id ? 'selected' : ''}>${escapeHtml(ph.shortTitle)}</option>`
                  )
                  .join('')}
              </select>

              <select id="filter-stage" aria-label="Filtrar etapa">
                <option value="">Etapa: Todas</option>
                ${APP_CONFIG.stages
                  .map(
                    (st) =>
                      `<option value="${st.id}" ${this.filters.etapa === st.id ? 'selected' : ''}>${escapeHtml(st.label)}</option>`
                  )
                  .join('')}
                <option value="caderno" ${this.filters.etapa === 'caderno' ? 'selected' : ''}>Caderno</option>
              </select>

              <select id="filter-event" aria-label="Filtrar tipo de evento">
                <option value="">Evento: Todos</option>
                ${Object.entries(APP_CONFIG.eventLabels)
                  .map(
                    ([id, label]) =>
                      `<option value="${id}" ${this.filters.tipoEvento === id ? 'selected' : ''}>${escapeHtml(label)}</option>`
                  )
                  .join('')}
              </select>

              <select id="filter-error" aria-label="Filtrar categoria de erro">
                <option value="">Erro: Todas categorias</option>
                ${Object.entries(APP_CONFIG.errorCategories)
                  .map(
                    ([id, label]) =>
                      `<option value="${id}" ${this.filters.categoriaErro === id ? 'selected' : ''}>${escapeHtml(label)}</option>`
                  )
                  .join('')}
              </select>

              <input
                type="search"
                id="filter-search"
                placeholder="Buscar sessionId ou descrição..."
                value="${escapeHtml(this.filters.search)}"
              />
            </div>
          </div>

          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn ${this.activeTab === 'overview' ? 'active' : ''}" data-admin-tab="overview">KPIs e Análises</button>
            <button type="button" class="tab-btn ${this.activeTab === 'sessions' ? 'active' : ''}" data-admin-tab="sessions">Sessões (${filtered.sessions.length})</button>
            <button type="button" class="tab-btn ${this.activeTab === 'events' ? 'active' : ''}" data-admin-tab="events">Eventos (${filtered.events.length})</button>
          </div>

          <div class="admin-tab-content">
            ${this.activeTab === 'overview' ? this.renderOverviewTab(k, maxErrors) : ''}
            ${this.activeTab === 'sessions' ? this.renderSessionsTab(filtered.sessions) : ''}
            ${this.activeTab === 'events' ? this.renderEventsTab(filtered.events) : ''}
          </div>
        </div>
      </div>
    `;

    this.bindDashboardEvents(filtered, stamp);
  }

  renderOverviewTab(k, maxErrors) {
    return `
      <section class="kpi-grid" aria-label="Indicadores principais">
        <article class="kpi-card">
          <span class="kpi-label">Sessões Registradas</span>
          <strong class="kpi-value">${k.totalSessions}</strong>
          <small>${k.completedSessions} concluíram ao menos 1 fase</small>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Taxa de Conclusão</span>
          <strong class="kpi-value">${k.phaseCompletionRate}%</strong>
          <small>Fases 1, 2 e 3 consolidadas</small>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Tempo Médio / Sessão</span>
          <strong class="kpi-value">${formatDuration(k.avgSessionDurationMs)}</strong>
          <small>Validação média: ${k.avgValidationMs} ms</small>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Dicas Abertas</span>
          <strong class="kpi-value">${k.totalHints}</strong>
          <small>Média ${k.avgHintsPerSession} / sessão</small>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Erros Pedagógicos</span>
          <strong class="kpi-value">${k.totalErrors}</strong>
          <small>Categorizados por conceito POO</small>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Uso de Acessibilidade</span>
          <strong class="kpi-value">${k.accessibility.usageRate}%</strong>
          <small>Contraste: ${k.accessibility.highContrastSessions} • Fonte: ${k.accessibility.largeFontSessions}</small>
        </article>
      </section>

      <section class="admin-section" style="margin-bottom: 1rem;">
        <h3>Desempenho por Fase</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Fase</th>
                <th>Sessões Ativas</th>
                <th>Conclusões</th>
                <th>Taxa de Conclusão</th>
                <th>Erros</th>
                <th>Dicas</th>
              </tr>
            </thead>
            <tbody>
              ${(k.phaseMetrics || [])
                .map(
                  (ph) => `
                <tr>
                  <td><strong>${escapeHtml(ph.title)}</strong></td>
                  <td>${ph.activeSessions}</td>
                  <td>${ph.completedSessions}</td>
                  <td>${ph.completionRate}%</td>
                  <td>${ph.errorsCount}</td>
                  <td>${ph.hintsCount}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>

      <div class="admin-two-col">
        <section class="admin-section">
          <h3>Desempenho por Etapa</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Etapa</th>
                  <th>Conclusão</th>
                  <th>Tentativas/Acerto</th>
                  <th>Erros</th>
                  <th>Dicas</th>
                  <th>Tempo Médio</th>
                </tr>
              </thead>
              <tbody>
                ${k.stageMetrics
                  .map(
                    (st) => `
                  <tr>
                    <td><strong>${escapeHtml(st.label)}</strong></td>
                    <td>${st.completionRate}% (${st.completedSessions})</td>
                    <td>${st.avgAttemptsToSuccess || '—'}</td>
                    <td>${st.errorsCount}</td>
                    <td>${st.hintsCount}</td>
                    <td>${formatDuration(st.avgDurationMs)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="admin-section">
          <h3>Erros Pedagógicos por Categoria</h3>
          <div class="bar-chart-list">
            ${Object.entries(k.errorDistribution)
              .map(([cat, count]) => {
                const pct = Math.round((count / maxErrors) * 100);
                return `
                  <div class="bar-row">
                    <div class="bar-row-head">
                      <span>${escapeHtml(APP_CONFIG.errorCategories[cat] || cat)}</span>
                      <strong>${count}</strong>
                    </div>
                    <div class="bar-track">
                      <div class="bar-fill" style="width: ${count > 0 ? Math.max(6, pct) : 0}%"></div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>
      </div>
    `;
  }

  renderSessionsTab(sessions) {
    if (sessions.length === 0) {
      return '<p class="empty-state">Nenhuma sessão encontrada para os filtros atuais.</p>';
    }
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Session ID</th>
              <th>Início</th>
              <th>Status</th>
              <th>Duração</th>
              <th>Erros</th>
              <th>Dicas</th>
              <th>Acessib.</th>
              <th>Origem</th>
            </tr>
          </thead>
          <tbody>
            ${sessions
              .map(
                (s) => `
              <tr>
                <td><code>${escapeHtml(s.sessionId)}</code> ${s.isTest ? '<span class="badge badge-warn">teste</span>' : ''}</td>
                <td>${formatDateTime(s.startedAt)}</td>
                <td><span class="badge ${s.completed ? 'badge-ok' : 'badge-neutral'}">${s.completed ? 'Concluída' : 'Em andamento'}</span></td>
                <td>${formatDuration(s.totalDurationMs)}</td>
                <td>${s.totalErrors}</td>
                <td>${s.hintsOpened}</td>
                <td>${s.usedHighContrast ? 'Contraste ' : ''}${s.usedLargeFont ? 'Fonte+' : ''}${!s.usedHighContrast && !s.usedLargeFont ? 'Padrão' : ''}</td>
                <td>${s.source === 'cloudflare_d1' ? 'D1' : 'Local'}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  renderEventsTab(events) {
    if (events.length === 0) {
      return '<p class="empty-state">Nenhum evento encontrado para os filtros atuais.</p>';
    }
    const visible = events.slice(0, 250);
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Data/Hora</th>
              <th>Sessão</th>
              <th>Fase</th>
              <th>Etapa</th>
              <th>Evento</th>
              <th>Categoria / Detalhe</th>
              <th>Validação</th>
              <th>Origem</th>
            </tr>
          </thead>
          <tbody>
            ${visible
              .map(
                (ev) => `
              <tr>
                <td>${formatDateTime(ev.timestamp)}</td>
                <td><code>${escapeHtml(ev.sessionId)}</code></td>
                <td>${escapeHtml(ev.fase || 'fase_1_petshop')}</td>
                <td>${escapeHtml(ev.etapa)}</td>
                <td><span class="badge badge-neutral">${escapeHtml(APP_CONFIG.eventLabels[ev.tipoEvento] || ev.tipoEvento)}</span></td>
                <td>
                  ${ev.categoriaErro ? `<strong>${escapeHtml(APP_CONFIG.errorCategories[ev.categoriaErro] || ev.categoriaErro)}:</strong> ` : ''}
                  ${escapeHtml(ev.descricaoErro || (ev.dicaNivel ? `Dica nível ${ev.dicaNivel}` : ev.tentativaNum ? `Tentativa #${ev.tentativaNum}` : '—'))}
                </td>
                <td>${typeof ev.validationMs === 'number' ? `${ev.validationMs} ms` : '—'}</td>
                <td>${ev.source === 'cloudflare_d1' ? 'D1' : 'Local'}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${events.length > 250 ? `<p class="table-note">Exibindo os 250 eventos mais recentes de ${events.length}. Use a exportação CSV/JSON para o conjunto completo.</p>` : ''}
    `;
  }

  bindDashboardEvents(filtered, stamp) {
    this.root.querySelector('#admin-close-btn').addEventListener('click', () => this.close());
    this.root.querySelector('#admin-lock-btn').addEventListener('click', () => {
      this.mode = 'locked';
      this.setStatus('', 'info');
      this.render();
    });
    this.root.querySelector('#admin-refresh-btn').addEventListener('click', () => {
      if (this.dataset.remoteConnected && this.adminKey) {
        this.connectRemoteAndLoad(getWorkerBaseUrl(), this.adminKey);
      } else {
        this.loadLocalOnly();
      }
    });

    this.root.querySelector('#btn-export-txt').addEventListener('click', () => {
      this.triggerDownload(
        `bytecraft-relatorio-${stamp}.txt`,
        this.buildTxtReport(filtered),
        'text/plain;charset=utf-8'
      );
    });

    this.root.querySelector('#btn-export-csv').addEventListener('click', () => {
      this.triggerDownload(
        `bytecraft-dados-${stamp}.csv`,
        this.buildCsvContent(filtered.events),
        'text/csv;charset=utf-8'
      );
    });

    this.root.querySelector('#btn-export-json').addEventListener('click', () => {
      const backup = {
        exportedAt: new Date().toISOString(),
        source: this.dataset.remoteConnected ? 'cloudflare_d1_merged' : 'local_storage',
        filters: this.filters,
        kpis: filtered.kpis,
        sessions: filtered.sessions,
        events: filtered.events,
      };
      this.triggerDownload(
        `bytecraft-backup-${stamp}.json`,
        JSON.stringify(backup, null, 2),
        'application/json;charset=utf-8'
      );
    });

    this.root.querySelector('#btn-copy-txt').addEventListener('click', () => this.copySummaryTxt());
    this.root
      .querySelector('#btn-clear-test')
      .addEventListener('click', () => this.clearTestData());

    // Filtros
    this.root.querySelector('#filter-source').addEventListener('change', (e) => {
      this.filters.source = e.target.value;
      this.render();
    });
    this.root.querySelector('#filter-fase').addEventListener('change', (e) => {
      this.filters.fase = e.target.value;
      this.render();
    });
    this.root.querySelector('#filter-stage').addEventListener('change', (e) => {
      this.filters.etapa = e.target.value;
      this.render();
    });
    this.root.querySelector('#filter-event').addEventListener('change', (e) => {
      this.filters.tipoEvento = e.target.value;
      this.render();
    });
    this.root.querySelector('#filter-error').addEventListener('change', (e) => {
      this.filters.categoriaErro = e.target.value;
      this.render();
    });
    this.root.querySelector('#filter-search').addEventListener('input', (e) => {
      this.filters.search = e.target.value;
      this.render();
      const input = this.root.querySelector('#filter-search');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    });

    // Abas
    this.root.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.adminTab;
        this.render();
      });
    });
  }
}
