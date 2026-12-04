/**
 * ByteCraft Solutions — Orquestrador Principal da Aplicação (Fases 1, 2 e 3)
 *
 * Conecta:
 * - Cenário 3D (OfficeScene3D)
 * - Motor Pedagógico de POO (OopEngine — 3 fases completas)
 * - Telemetria e Persistência (TelemetryService)
 * - Painel Admin (AdminPanel — Alt + Shift + P ou Terminal Admin no escritório 3D)
 * - HUD, Seletor de Fases, Acessibilidade e Modais
 */

import { APP_CONFIG } from './config.js';
import { TelemetryService } from './telemetry.js';
import { OopEngine } from './oopEngine.js';
import { OfficeScene3D } from './scene3d.js';
import { AdminPanel } from './adminPanel.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDurationShort(ms) {
  const sec = Math.max(0, Math.round((ms || 0) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}min ${s}s` : `${s}s`;
}

class ByteCraftApp {
  constructor() {
    this.telemetry = new TelemetryService();
    this.engine = new OopEngine(this.telemetry, () => this.handleEngineStateChange());

    this.activeModal = null;
    this.previousModalBeforeNotebook = null;
    this.notebookTab = 'briefing';
    this.notebookHintStage = 'heranca_classes';
    this.selectedStage2MemberId = null;

    // Feedback isolado por fase e etapa
    this.stageFeedbackByPhase = {};
    this.accessibility = { highContrast: false, largeFont: false };
    this.nearestStation = null;

    this.cacheDom();
    this.loadAccessibilityPreference();
    this.initScene3D();
    this.initAdminPanel();
    this.bindGlobalControls();

    this.telemetry.trackSessionStart();
    this.syncSceneProgress(false);
    this.renderHud();
    this.openModal('welcome');
  }

  getPhaseFeedbackMap() {
    const pid = this.engine.getCurrentPhaseId();
    if (!this.stageFeedbackByPhase[pid]) {
      this.stageFeedbackByPhase[pid] = {
        heranca_classes: null,
        atributos_metodos: null,
        encapsulamento: null,
        refatoracao: null,
      };
    }
    return this.stageFeedbackByPhase[pid];
  }

  cacheDom() {
    this.dom = {
      sceneContainer: document.getElementById('scene-container'),
      hudPhaseSwitcher: document.getElementById('hud-phase-switcher'),
      hudProgressPills: document.getElementById('hud-progress-pills'),
      hudMissionHint: document.getElementById('hud-mission-hint'),
      proximityBar: document.getElementById('proximity-prompt'),
      proximityLabel: document.getElementById('proximity-label'),
      proximityBtn: document.getElementById('proximity-action-btn'),
      btnOpenNotebook: document.getElementById('btn-open-notebook'),
      btnToggleContrast: document.getElementById('btn-toggle-contrast'),
      btnToggleFont: document.getElementById('btn-toggle-font'),
      quickMeetingBtn: document.getElementById('quick-goto-meeting'),
      quickWorkstationBtn: document.getElementById('quick-goto-workstation'),
      toastRegion: document.getElementById('toast-region'),

      welcomeModal: document.getElementById('welcome-modal'),
      meetingModal: document.getElementById('meeting-modal'),
      notebookModal: document.getElementById('notebook-modal'),
      workstationModal: document.getElementById('workstation-modal'),
      victoryModal: document.getElementById('victory-modal'),
      adminModal: document.getElementById('admin-modal'),
    };
  }

  initScene3D() {
    this.scene3d = new OfficeScene3D(this.dom.sceneContainer, {
      onInteract: (stationId) => this.handleStationInteraction(stationId),
      onProximityChange: (station) => this.handleProximityChange(station),
    });
    this.scene3d.setHighContrast(this.accessibility.highContrast);
  }

  initAdminPanel() {
    this.adminPanel = new AdminPanel(this.dom.adminModal, this.telemetry, () => {
      if (this.activeModal === 'admin') {
        this.activeModal = null;
        this.scene3d.pauseInput(false);
      }
    });
  }

  loadAccessibilityPreference() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(APP_CONFIG.telemetry.storageAccessibilityKey) || '{}'
      );
      this.accessibility.highContrast = Boolean(saved.highContrast);
      this.accessibility.largeFont = Boolean(saved.largeFont);
    } catch {
      // Usa padrão
    }
    this.applyAccessibility(false);
  }

  applyAccessibility(recordTelemetry = true) {
    document.body.classList.toggle('high-contrast', this.accessibility.highContrast);
    document.body.classList.toggle('large-font', this.accessibility.largeFont);

    if (this.dom.btnToggleContrast) {
      this.dom.btnToggleContrast.setAttribute(
        'aria-pressed',
        String(this.accessibility.highContrast)
      );
      this.dom.btnToggleContrast.classList.toggle('active', this.accessibility.highContrast);
    }
    if (this.dom.btnToggleFont) {
      this.dom.btnToggleFont.setAttribute('aria-pressed', String(this.accessibility.largeFont));
      this.dom.btnToggleFont.classList.toggle('active', this.accessibility.largeFont);
    }

    try {
      localStorage.setItem(
        APP_CONFIG.telemetry.storageAccessibilityKey,
        JSON.stringify(this.accessibility)
      );
    } catch {
      // Ignora erro de storage
    }

    if (this.scene3d) {
      this.scene3d.setHighContrast(this.accessibility.highContrast);
    }

    this.telemetry.setAccessibilityState(
      this.accessibility,
      recordTelemetry,
      this.engine.getState().activeStage || 'reuniao_chefe'
    );
  }

  switchPhase(phaseId, openMeetingImmediately = false) {
    if (!this.engine.setCurrentPhase(phaseId)) return;
    this.selectedStage2MemberId = null;
    const data = this.engine.getPhaseData();
    this.syncSceneProgress(false);
    this.renderHud();

    if (openMeetingImmediately) {
      this.openModal('meeting');
      this.showToast(`Iniciando ${data.title}!`, 'info');
    } else if (this.activeModal && this.activeModal !== 'admin' && this.activeModal !== 'welcome') {
      this.closeAllModals();
      this.showToast(`Projeto alternado para ${data.title}.`, 'info');
    } else {
      this.showToast(`Projeto ativo: ${data.title}.`, 'info');
    }
  }

  syncSceneProgress(celebrate = false) {
    if (!this.scene3d) return;
    const st = this.engine.getState();
    this.scene3d.updateProgress(
      {
        phaseId: this.engine.getCurrentPhaseId(),
        meetingCompleted: st.meetingCompleted,
        completedTechnicalCount: this.engine.getCompletedTechnicalCount(),
        phaseCompleted: st.phaseCompleted,
        completedStages: st.completedStages,
      },
      celebrate
    );
  }

  bindGlobalControls() {
    this.dom.btnOpenNotebook.addEventListener('click', () => {
      this.openNotebook('briefing');
    });

    this.dom.btnToggleContrast.addEventListener('click', () => {
      this.accessibility.highContrast = !this.accessibility.highContrast;
      this.applyAccessibility(true);
      this.showToast(
        this.accessibility.highContrast ? 'Alto contraste ativado.' : 'Alto contraste desativado.',
        'info'
      );
    });

    this.dom.btnToggleFont.addEventListener('click', () => {
      this.accessibility.largeFont = !this.accessibility.largeFont;
      this.applyAccessibility(true);
      this.showToast(
        this.accessibility.largeFont
          ? 'Tamanho de fonte ampliado.'
          : 'Tamanho de fonte padrão restaurado.',
        'info'
      );
    });

    this.dom.proximityBtn.addEventListener('click', () => {
      if (this.nearestStation) {
        this.handleStationInteraction(this.nearestStation.id);
      }
    });

    this.dom.quickMeetingBtn.addEventListener('click', () => {
      this.closeAllModals();
      this.scene3d.focusStation('meeting');
    });

    this.dom.quickWorkstationBtn.addEventListener('click', () => {
      this.closeAllModals();
      this.scene3d.focusStation('workstation');
    });

    const startBtn = document.getElementById('btn-start-game');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.closeAllModals();
        this.showToast(
          'Caminhe até a Sala de Reunião (à esquerda) ou clique na mesa para falar com o Chefe!',
          'info'
        );
      });
    }

    const startMeetingBtn = document.getElementById('btn-start-direct-meeting');
    if (startMeetingBtn) {
      startMeetingBtn.addEventListener('click', () => {
        this.closeAllModals();
        this.openModal('meeting');
      });
    }

    window.addEventListener('keydown', (e) => {
      // Novos atalhos do Painel Admin (sem conflito com Ctrl+Shift+A do Chrome): F9, Alt + Shift + P ou Ctrl + Alt + P
      const isPKey = e.code === 'KeyP' || e.key?.toLowerCase() === 'p';
      const isAdminShortcut =
        e.code === 'F9' ||
        e.key === 'F9' ||
        (((e.altKey && e.shiftKey) || (e.ctrlKey && e.altKey)) && isPKey);

      if (isAdminShortcut) {
        e.preventDefault();
        if (this.adminPanel.isOpen) {
          this.adminPanel.close();
        } else {
          this.openAdminPanel();
        }
        return;
      }

      if (e.code === 'Escape' && this.activeModal && this.activeModal !== 'welcome') {
        e.preventDefault();
        if (this.activeModal === 'admin') {
          this.adminPanel.close();
        } else if (this.activeModal === 'notebook' && this.previousModalBeforeNotebook) {
          const backTo = this.previousModalBeforeNotebook;
          this.previousModalBeforeNotebook = null;
          this.openModal(backTo);
        } else {
          this.closeAllModals();
        }
        return;
      }

      const tag = document.activeElement?.tagName;
      if (
        e.code === 'KeyC' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        this.activeModal !== 'admin' &&
        this.activeModal !== 'welcome'
      ) {
        e.preventDefault();
        if (this.activeModal === 'notebook') {
          const backTo = this.previousModalBeforeNotebook;
          this.previousModalBeforeNotebook = null;
          if (backTo) this.openModal(backTo);
          else this.closeAllModals();
        } else {
          this.openNotebook('briefing');
        }
      }
    });
  }

  openAdminPanel() {
    this.closeAllModals();
    this.activeModal = 'admin';
    this.scene3d.pauseInput(true);
    this.adminPanel.open();
  }

  handleProximityChange(station) {
    this.nearestStation = station;
    if (!station) {
      this.dom.proximityBar.classList.add('hidden');
      return;
    }
    const data = this.engine.getPhaseData();
    this.dom.proximityLabel.textContent =
      station.id === 'meeting' ? `Sala de Reunião (${data.clientName})` : station.label;
    this.dom.proximityBtn.textContent = `[E] ${station.actionHint}`;
    this.dom.proximityBar.classList.remove('hidden');
  }

  handleStationInteraction(stationId) {
    if (stationId === 'admin') {
      this.openAdminPanel();
      return;
    }
    if (stationId === 'meeting') {
      this.openModal('meeting');
      return;
    }
    if (stationId === 'notebook') {
      this.openNotebook('uml');
      return;
    }
    if (stationId === 'workstation') {
      const data = this.engine.getPhaseData();
      if (!this.engine.getState().meetingCompleted) {
        this.showToast(
          `Passe primeiro na Sala de Reunião para ouvir o briefing de ${data.clientName}!`,
          'warning'
        );
        this.openModal('meeting');
        return;
      }
      const nextStage = this.engine.getNextPendingStage();
      this.engine.setActiveStage(nextStage === 'reuniao_chefe' ? 'heranca_classes' : nextStage);
      this.openModal('workstation');
    }
  }

  handleEngineStateChange() {
    this.renderHud();
    this.syncSceneProgress(false);
  }

  showToast(message, tone = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast tone-${tone}`;
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    this.dom.toastRegion.appendChild(toast);
    window.setTimeout(() => {
      toast.classList.add('fade-out');
      window.setTimeout(() => toast.remove(), 260);
    }, 3600);
  }

  closeAllModals() {
    this.activeModal = null;
    this.previousModalBeforeNotebook = null;
    const modals = [
      this.dom.welcomeModal,
      this.dom.meetingModal,
      this.dom.notebookModal,
      this.dom.workstationModal,
      this.dom.victoryModal,
    ];
    for (const m of modals) {
      m.classList.add('hidden');
      m.setAttribute('aria-hidden', 'true');
    }
    if (this.adminPanel?.isOpen) {
      this.adminPanel.close();
    }
    this.scene3d.pauseInput(false);
  }

  openModal(name) {
    const keepReturn = name === 'notebook' ? this.previousModalBeforeNotebook : null;
    this.closeAllModals();
    this.previousModalBeforeNotebook = keepReturn;
    this.activeModal = name;
    this.scene3d.pauseInput(true);

    const map = {
      welcome: this.dom.welcomeModal,
      meeting: this.dom.meetingModal,
      notebook: this.dom.notebookModal,
      workstation: this.dom.workstationModal,
      victory: this.dom.victoryModal,
    };

    const el = map[name];
    if (!el) return;
    el.classList.remove('hidden');
    el.setAttribute('aria-hidden', 'false');

    if (name === 'meeting') this.renderMeetingModal();
    if (name === 'notebook') this.renderNotebookModal();
    if (name === 'workstation') this.renderWorkstationModal();
    if (name === 'victory') this.renderVictoryModal();
  }

  openNotebook(tab = 'briefing', stageForHints = null) {
    if (this.activeModal === 'workstation' || this.activeModal === 'meeting') {
      this.previousModalBeforeNotebook = this.activeModal;
    }
    this.notebookTab = tab;
    if (stageForHints) {
      this.notebookHintStage = stageForHints;
    } else {
      const st = this.engine.getState();
      this.notebookHintStage = st.meetingCompleted
        ? st.activeStage || 'heranca_classes'
        : 'reuniao_chefe';
    }
    this.openModal('notebook');
  }

  // ---------------------------------------------------------------------------
  // HUD Superior (Seletor de Fases + Progresso da Fase Atual)
  // ---------------------------------------------------------------------------
  renderHud() {
    const st = this.engine.getState();
    const data = this.engine.getPhaseData();
    const allPhases = this.engine.getAllPhasesStatus();

    this.dom.hudPhaseSwitcher.innerHTML = allPhases
      .map(
        (ph) => `
        <button
          type="button"
          class="phase-tab ${ph.isCurrent ? 'active' : ''} ${ph.phaseCompleted ? 'done' : ''}"
          data-switch-phase="${ph.id}"
          title="${escapeHtml(ph.title)} — ${escapeHtml(ph.clientName)}"
        >
          <span class="phase-num">${ph.phaseCompleted ? '✓' : `F${ph.number}`}</span>
          <span class="phase-short">${escapeHtml(ph.shortTitle.replace(/^Fase \d+:\s*/, ''))}</span>
        </button>
      `
      )
      .join('');

    this.dom.hudPhaseSwitcher.querySelectorAll('[data-switch-phase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.switchPhase;
        if (targetId !== this.engine.getCurrentPhaseId()) {
          this.switchPhase(targetId, false);
        }
      });
    });

    this.dom.hudProgressPills.innerHTML = APP_CONFIG.stages
      .map((stage) => {
        const done = Boolean(st.completedStages[stage.id]);
        const active = st.activeStage === stage.id && !done;
        return `
          <span class="progress-step ${done ? 'done' : ''} ${active ? 'active' : ''}" title="${escapeHtml(stage.label)}">
            <span class="step-dot">${done ? '✓' : stage.order === 0 ? '•' : stage.order}</span>
            <span class="step-name">${escapeHtml(stage.shortLabel)}</span>
          </span>
        `;
      })
      .join('');

    if (!st.meetingCompleted) {
      this.dom.hudMissionHint.textContent = `${data.shortTitle}: Vá à Sala de Reunião falar com o Chefe.`;
    } else if (!st.phaseCompleted) {
      const techDone = this.engine.getCompletedTechnicalCount();
      this.dom.hudMissionHint.textContent = `${data.shortTitle} • ${techDone}/4 etapas resolvidas`;
    } else {
      const nextId = this.engine.getNextPhaseId();
      this.dom.hudMissionHint.textContent = nextId
        ? `${data.shortTitle} concluída! Avance para a próxima fase no topo.`
        : 'Todas as 3 fases concluídas! Parabéns, Dev POO!';
    }
  }

  // ---------------------------------------------------------------------------
  // Modal 1: Sala de Reunião com o Chefe
  // ---------------------------------------------------------------------------
  renderMeetingModal() {
    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const step = data.meetingSteps[st.meetingStepIndex];
    const isLast = st.meetingStepIndex === data.meetingSteps.length - 1;

    this.dom.meetingModal.innerHTML = `
      <div class="modal-card meeting-card" role="dialog" aria-modal="true" aria-labelledby="meeting-title">
        <header class="modal-header">
          <div>
            <p class="modal-kicker">Sala de Reunião • ${escapeHtml(data.title)}</p>
            <h2 id="meeting-title">Briefing — ${escapeHtml(data.clientName)}</h2>
          </div>
          <button type="button" class="icon-btn" id="meeting-close" aria-label="Fechar reunião">✕</button>
        </header>

        <div class="modal-body">
          <div class="dialogue-stage">
            <div class="speaker-badge">
              <span class="speaker-avatar" aria-hidden="true">${step.avatar}</span>
              <div>
                <strong>${escapeHtml(step.speaker)}</strong>
                <small>${escapeHtml(step.role)} • Passo ${st.meetingStepIndex + 1} de ${data.meetingSteps.length}</small>
              </div>
            </div>

            <p class="dialogue-text">${escapeHtml(step.text)}</p>

            <div class="dialogue-highlight">
              <strong>Ponto-chave:</strong> ${escapeHtml(step.highlight)}
            </div>
          </div>

          <div class="meeting-steps-dots" aria-hidden="true">
            ${data.meetingSteps
              .map(
                (_, i) =>
                  `<span class="dot ${i === st.meetingStepIndex ? 'active' : i < st.meetingStepIndex ? 'done' : ''}"></span>`
              )
              .join('')}
          </div>
        </div>

        <footer class="modal-footer">
          <button type="button" class="btn btn-ghost" id="meeting-prev" ${st.meetingStepIndex === 0 ? 'disabled' : ''}>Anterior</button>
          <div class="footer-right-group">
            <button type="button" class="btn btn-secondary" id="meeting-open-notebook">Abrir Caderno</button>
            <button type="button" class="btn btn-primary" id="meeting-next">
              ${isLast ? (st.meetingCompleted ? 'Ir para a Estação de Trabalho' : 'Aceitar Missão e Ir para a Estação') : 'Continuar'}
            </button>
          </div>
        </footer>
      </div>
    `;

    this.dom.meetingModal
      .querySelector('#meeting-close')
      .addEventListener('click', () => this.closeAllModals());
    this.dom.meetingModal.querySelector('#meeting-prev').addEventListener('click', () => {
      this.engine.previousMeetingStep();
      this.renderMeetingModal();
    });
    this.dom.meetingModal.querySelector('#meeting-open-notebook').addEventListener('click', () => {
      this.openNotebook('briefing', 'reuniao_chefe');
    });
    this.dom.meetingModal.querySelector('#meeting-next').addEventListener('click', () => {
      const res = this.engine.advanceMeetingStep();
      if (res.completed) {
        this.syncSceneProgress(true);
        this.closeAllModals();
        this.showToast(
          `Missão aceita (${data.shortTitle})! Caminhando para a Estação de Trabalho...`,
          'success'
        );
        this.scene3d.focusStation('workstation');
      } else {
        this.renderMeetingModal();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Modal 2: Caderno do Trainee (Briefing, UML Ao Vivo e Dicas Graduais)
  // ---------------------------------------------------------------------------
  renderNotebookModal() {
    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const uml = this.engine.getDynamicUmlModel();
    const stageHints = data.hintsByStage[this.notebookHintStage] || [];
    const revealedCount = st.revealedHints[this.notebookHintStage] || 0;

    this.dom.notebookModal.innerHTML = `
      <div class="modal-card notebook-card" role="dialog" aria-modal="true" aria-labelledby="notebook-title">
        <header class="modal-header">
          <div>
            <p class="modal-kicker">Guia de Apoio Pedagógico • ${escapeHtml(data.title)}</p>
            <h2 id="notebook-title">Caderno do Trainee</h2>
          </div>
          <div class="header-actions-inline">
            ${this.previousModalBeforeNotebook ? '<button type="button" class="btn btn-secondary btn-sm" id="notebook-back">Voltar ao Terminal</button>' : ''}
            <button type="button" class="icon-btn" id="notebook-close" aria-label="Fechar caderno">✕</button>
          </div>
        </header>

        <div class="modal-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn ${this.notebookTab === 'briefing' ? 'active' : ''}" data-nb-tab="briefing">Briefing & Requisitos</button>
            <button type="button" class="tab-btn ${this.notebookTab === 'uml' ? 'active' : ''}" data-nb-tab="uml">Diagrama de Classes (UML)</button>
            <button type="button" class="tab-btn ${this.notebookTab === 'hints' ? 'active' : ''}" data-nb-tab="hints">Dicas Graduais</button>
          </div>

          ${
            this.notebookTab === 'briefing'
              ? `
            <div class="notebook-panel">
              <h3>${escapeHtml(data.title)} — ${escapeHtml(data.clientName)}</h3>
              <p>${escapeHtml(data.summary)}</p>

              <h4>Checklist de Entrega</h4>
              <ul class="requirements-list">
                ${APP_CONFIG.stages
                  .map(
                    (stage) => `
                  <li class="${st.completedStages[stage.id] ? 'done' : ''}">
                    <span class="req-check">${st.completedStages[stage.id] ? '✔' : '○'}</span>
                    <span><strong>${escapeHtml(stage.label)}</strong></span>
                  </li>
                `
                  )
                  .join('')}
              </ul>

              <div class="concept-cheatsheet">
                <h4>Conceitos-Chave desta Fase</h4>
                <div class="cheatsheet-grid">
                  ${data.cheatsheet
                    .map(
                      (c) =>
                        `<div><strong>${escapeHtml(c.term)}:</strong> ${escapeHtml(c.desc)}</div>`
                    )
                    .join('')}
                </div>
              </div>
            </div>
          `
              : ''
          }

          ${
            this.notebookTab === 'uml'
              ? `
            <div class="notebook-panel">
              <p class="uml-intro">Este diagrama se atualiza automaticamente conforme você resolve a ${escapeHtml(data.shortTitle)} na Estação de Trabalho.</p>
              <div class="uml-diagram">
                ${this.renderUmlBox(uml.classes[0], true)}
                <div class="uml-connector" aria-hidden="true">
                  <div class="uml-arrow-head">△</div>
                  <div class="uml-stem"></div>
                  <div class="uml-branch-bar"></div>
                </div>
                <div class="uml-subclasses-row">
                  ${uml.classes
                    .slice(1)
                    .map((cls) => this.renderUmlBox(cls, false))
                    .join('')}
                </div>
              </div>
            </div>
          `
              : ''
          }

          ${
            this.notebookTab === 'hints'
              ? `
            <div class="notebook-panel">
              <div class="hint-stage-picker">
                <label for="hint-stage-select"><strong>Escolha a etapa para consultar dicas:</strong></label>
                <select id="hint-stage-select">
                  ${APP_CONFIG.stages
                    .map(
                      (s) =>
                        `<option value="${s.id}" ${this.notebookHintStage === s.id ? 'selected' : ''}>${escapeHtml(s.label)}</option>`
                    )
                    .join('')}
                </select>
              </div>

              <p class="hint-note">As dicas são reveladas gradualmente (do conceito geral até o exemplo prático). Cada dica revelada é registrada nas métricas de aprendizagem.</p>

              <div class="hints-list">
                ${
                  revealedCount === 0
                    ? '<div class="empty-state">Nenhuma dica revelada ainda para esta etapa. Clique no botão abaixo se precisar de ajuda!</div>'
                    : stageHints
                        .slice(0, revealedCount)
                        .map(
                          (h) => `
                      <article class="hint-card">
                        <strong>${escapeHtml(h.title)}</strong>
                        <p>${escapeHtml(h.text)}</p>
                      </article>
                    `
                        )
                        .join('')
                }
              </div>

              <div class="hint-action-bar">
                <button type="button" class="btn btn-primary" id="btn-reveal-hint" ${revealedCount >= stageHints.length ? 'disabled' : ''}>
                  ${
                    revealedCount >= stageHints.length
                      ? 'Todas as dicas desta etapa foram reveladas'
                      : `Revelar Dica Nível ${revealedCount + 1} de ${stageHints.length}`
                  }
                </button>
              </div>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;

    this.dom.notebookModal
      .querySelector('#notebook-close')
      .addEventListener('click', () => this.closeAllModals());
    const backBtn = this.dom.notebookModal.querySelector('#notebook-back');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        const prev = this.previousModalBeforeNotebook;
        this.previousModalBeforeNotebook = null;
        this.openModal(prev);
      });
    }

    this.dom.notebookModal.querySelectorAll('[data-nb-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.notebookTab = btn.dataset.nbTab;
        this.renderNotebookModal();
      });
    });

    const stageSelect = this.dom.notebookModal.querySelector('#hint-stage-select');
    if (stageSelect) {
      stageSelect.addEventListener('change', (e) => {
        this.notebookHintStage = e.target.value;
        this.renderNotebookModal();
      });
    }

    const revealBtn = this.dom.notebookModal.querySelector('#btn-reveal-hint');
    if (revealBtn) {
      revealBtn.addEventListener('click', () => {
        const res = this.engine.revealNextHint(this.notebookHintStage);
        if (res.revealed) {
          this.renderNotebookModal();
        }
      });
    }
  }

  renderUmlBox(cls, isBase) {
    return `
      <div class="uml-box ${isBase ? 'uml-base' : 'uml-sub'} ${cls.hierarchyConfirmed ? 'confirmed' : ''}">
        <div class="uml-box-header">
          <strong>${escapeHtml(cls.name)}</strong>
          <span>${escapeHtml(cls.stereotype)}</span>
        </div>
        <div class="uml-box-section">
          <small>Atributos</small>
          ${
            cls.attributes.length
              ? cls.attributes.map((a) => `<code>${escapeHtml(a)}</code>`).join('')
              : '<span class="uml-empty">(a definir)</span>'
          }
        </div>
        <div class="uml-box-section">
          <small>Métodos</small>
          ${
            cls.methods.length
              ? cls.methods.map((m) => `<code>${escapeHtml(m)}</code>`).join('')
              : '<span class="uml-empty">(a definir)</span>'
          }
        </div>
      </div>
    `;
  }

  // ---------------------------------------------------------------------------
  // Modal 3: Estação de Trabalho — Terminal de POO (4 Etapas por Fase)
  // ---------------------------------------------------------------------------
  renderWorkstationModal({ preserveScroll = false } = {}) {
    const prevBody = this.dom.workstationModal.querySelector('.ws-body');
    const savedScrollTop = preserveScroll && prevBody ? prevBody.scrollTop : 0;

    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const activeStage = [
      'heranca_classes',
      'atributos_metodos',
      'encapsulamento',
      'refatoracao',
    ].includes(st.activeStage)
      ? st.activeStage
      : 'heranca_classes';

    const techStages = APP_CONFIG.stages.filter((s) => s.order >= 1);

    this.dom.workstationModal.innerHTML = `
      <div class="modal-card workstation-card" role="dialog" aria-modal="true" aria-labelledby="ws-title">
        <header class="modal-header">
          <div>
            <p class="modal-kicker">Estação de Trabalho • ByteCraft IDE • ${escapeHtml(data.clientName)}</p>
            <h2 id="ws-title">Terminal de POO — ${escapeHtml(data.title)}</h2>
          </div>
          <div class="header-actions-inline">
            <button type="button" class="btn btn-secondary btn-sm" id="ws-open-hints">Dicas & UML</button>
            <button type="button" class="icon-btn" id="ws-close" aria-label="Fechar estação de trabalho">✕</button>
          </div>
        </header>

        <div class="ws-stepper" role="tablist" aria-label="Etapas da fase atual">
          ${techStages
            .map((stage) => {
              const done = Boolean(st.completedStages[stage.id]);
              const isCurrent = activeStage === stage.id;
              return `
                <button
                  type="button"
                  class="ws-step-btn ${isCurrent ? 'active' : ''} ${done ? 'done' : ''}"
                  data-ws-stage="${stage.id}"
                >
                  <span class="ws-step-num">${done ? '✓' : stage.order}</span>
                  <span>${escapeHtml(stage.shortLabel)}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        <div class="modal-body ws-body">
          ${activeStage === 'heranca_classes' ? this.renderStage1Content() : ''}
          ${activeStage === 'atributos_metodos' ? this.renderStage2Content() : ''}
          ${activeStage === 'encapsulamento' ? this.renderStage3Content() : ''}
          ${activeStage === 'refatoracao' ? this.renderStage4Content() : ''}
        </div>

        ${this.renderWorkstationFooter(activeStage)}
      </div>
    `;

    const newBody = this.dom.workstationModal.querySelector('.ws-body');
    if (newBody) {
      newBody.scrollTop = savedScrollTop;
    }

    this.dom.workstationModal
      .querySelector('#ws-close')
      .addEventListener('click', () => this.closeAllModals());
    this.dom.workstationModal.querySelector('#ws-open-hints').addEventListener('click', () => {
      this.openNotebook('hints', activeStage);
    });

    this.dom.workstationModal.querySelectorAll('[data-ws-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.setActiveStage(btn.dataset.wsStage);
        this.renderWorkstationModal();
      });
    });

    this.dom.workstationModal.querySelectorAll('[data-ws-next-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.setActiveStage(btn.dataset.wsNextStage);
        this.renderWorkstationModal();
      });
    });

    this.dom.workstationModal.querySelectorAll('[data-ws-open-victory]').forEach((btn) => {
      btn.addEventListener('click', () => this.openModal('victory'));
    });

    if (activeStage === 'heranca_classes') this.bindStage1Events();
    if (activeStage === 'atributos_metodos') this.bindStage2Events();
    if (activeStage === 'encapsulamento') this.bindStage3Events();
    if (activeStage === 'refatoracao') this.bindStage4Events();
  }

  getStageNextAction(stageId) {
    const st = this.engine.getState();
    if (stageId === 'heranca_classes' && st.completedStages.heranca_classes) {
      return { label: 'Ir para o próximo módulo →', nextStage: 'atributos_metodos' };
    }
    if (stageId === 'atributos_metodos' && st.completedStages.atributos_metodos) {
      return { label: 'Ir para o próximo módulo →', nextStage: 'encapsulamento' };
    }
    if (stageId === 'encapsulamento' && st.completedStages.encapsulamento) {
      return { label: 'Ir para o próximo módulo →', nextStage: 'refatoracao' };
    }
    if (stageId === 'refatoracao' && st.phaseCompleted) {
      return { label: 'Ver Resumo da Entrega →', openVictory: true };
    }
    return null;
  }

  renderWorkstationFooter(activeStage) {
    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const fb = this.getPhaseFeedbackMap()[activeStage];
    const nextAction = this.getStageNextAction(activeStage);
    const hasSuccessBannerWithNext = Boolean(nextAction && fb && fb.type === 'success');

    let statusText;
    let validateBtnId;
    let validateLabel;
    let isDone;

    if (activeStage === 'heranca_classes') {
      isDone = Boolean(st.completedStages.heranca_classes);
      const assignedCount = Object.keys(st.stage1Assignments || {}).length;
      statusText = isDone
        ? '✔ Etapa 1 concluída'
        : `${assignedCount}/${data.stage1Entities.length} entidades classificadas`;
      validateBtnId = 'btn-validate-s1';
      validateLabel = 'Validar Modelagem';
    } else if (activeStage === 'atributos_metodos') {
      isDone = Boolean(st.completedStages.atributos_metodos);
      const assignedCount = data.stage2Members.filter((m) => st.stage2Assignments[m.id]).length;
      statusText = isDone
        ? '✔ Etapa 2 concluída'
        : `${assignedCount}/${data.stage2Members.length} atribuídos`;
      validateBtnId = 'btn-validate-s2';
      validateLabel = 'Validar Atributos e Métodos';
    } else if (activeStage === 'encapsulamento') {
      isDone = Boolean(st.completedStages.encapsulamento);
      const assignedCount = Object.keys(st.stage3Assignments || {}).length;
      statusText = isDone
        ? '✔ Dados blindados com sucesso'
        : `${assignedCount}/${data.stage3Members.length} visibilidades definidas`;
      validateBtnId = 'btn-validate-s3';
      validateLabel = data.stageCopy.s3Button;
    } else {
      isDone = Boolean(st.completedStages.refatoracao);
      const selectedCount = Object.keys(st.stage4Selections || {}).length;
      statusText = isDone
        ? `✔ ${data.shortTitle} refatorada!`
        : `${selectedCount}/${data.stage4Steps.length} decisões selecionadas`;
      validateBtnId = 'btn-validate-s4';
      validateLabel = 'Validar Refatoração e Entregar';
    }

    const fallbackNextBtn =
      nextAction && !hasSuccessBannerWithNext
        ? nextAction.openVictory
          ? `<button type="button" class="btn btn-success" data-ws-open-victory="true">${escapeHtml(nextAction.label)}</button>`
          : `<button type="button" class="btn btn-success" data-ws-next-stage="${nextAction.nextStage}">${escapeHtml(nextAction.label)}</button>`
        : '';

    return `
      <footer class="modal-footer ws-footer">
        <span class="stage-status-chip ${isDone ? 'is-done' : ''}">${escapeHtml(statusText)}</span>
        <div class="footer-right-group">
          <button type="button" class="btn ${isDone ? 'btn-secondary' : 'btn-primary'}" id="${validateBtnId}">
            ${escapeHtml(validateLabel)}
          </button>
          ${fallbackNextBtn}
        </div>
      </footer>
    `;
  }

  // --- Etapa 1 ---
  renderStage1Content() {
    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const fb = this.getPhaseFeedbackMap().heranca_classes;
    const labels = data.stageCopy.s1RoleLabels;
    const nextAction = this.getStageNextAction('heranca_classes');

    return `
      <div class="stage-intro">
        <h3>${escapeHtml(data.stageCopy.s1Title)}</h3>
        <p>${escapeHtml(data.stageCopy.s1Desc)}</p>
      </div>

      ${fb ? this.renderFeedbackBox(fb, nextAction) : ''}

      <div class="entity-grid">
        ${data.stage1Entities
          .map((ent) => {
            const chosen = st.stage1Assignments[ent.id] || '';
            return `
              <article class="entity-card">
                <div class="entity-card-head">
                  <strong>class ${escapeHtml(ent.label)}</strong>
                  <small>${escapeHtml(ent.hint)}</small>
                </div>
                <div class="role-toggle-group" role="group" aria-label="Papel de ${escapeHtml(ent.label)}">
                  <button type="button" class="choice-pill ${chosen === 'base' ? 'selected' : ''}" data-s1-entity="${ent.id}" data-s1-role="base">${escapeHtml(labels.base)}</button>
                  <button type="button" class="choice-pill ${chosen === 'subclass' ? 'selected' : ''}" data-s1-entity="${ent.id}" data-s1-role="subclass">${escapeHtml(labels.subclass)}</button>
                  <button type="button" class="choice-pill ${chosen === 'external' ? 'selected' : ''}" data-s1-entity="${ent.id}" data-s1-role="external">${escapeHtml(labels.external)}</button>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  bindStage1Events() {
    const fbMap = this.getPhaseFeedbackMap();
    this.dom.workstationModal.querySelectorAll('[data-s1-entity]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fb = this.engine.assignStage1Role(btn.dataset.s1Entity, btn.dataset.s1Role);
        if (fb) fbMap.heranca_classes = fb;
        this.renderWorkstationModal({ preserveScroll: true });
      });
    });

    this.dom.workstationModal.querySelector('#btn-validate-s1').addEventListener('click', () => {
      const res = this.engine.validateStage1();
      fbMap.heranca_classes = {
        type: res.passed ? 'success' : 'error',
        title: res.passed ? 'Modelagem Validada!' : 'Revise a Modelagem',
        message: res.summary,
        details: res.issues?.map((i) => i.text) || [],
        validationMs: res.validationMs,
      };
      if (res.passed) {
        this.syncSceneProgress(true);
        this.showToast('Etapa 1 concluída! Servidor #1 estabilizado no escritório 3D.', 'success');
      }
      this.renderWorkstationModal({ preserveScroll: false });
    });
  }

  // --- Etapa 2 ---
  renderStage2Content() {
    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const fb = this.getPhaseFeedbackMap().atributos_metodos;
    const unassigned = data.stage2Members.filter((m) => !st.stage2Assignments[m.id]);
    const nextAction = this.getStageNextAction('atributos_metodos');

    return `
      <div class="stage-intro">
        <h3>${escapeHtml(data.stageCopy.s2Title)}</h3>
        <p>${escapeHtml(data.stageCopy.s2Desc)}</p>
      </div>

      ${fb ? this.renderFeedbackBox(fb, nextAction) : ''}

      <div class="stage2-pool">
        <div class="pool-header">
          <strong>Membros pendentes (${unassigned.length}/${data.stage2Members.length})</strong>
          <small>${this.selectedStage2MemberId ? 'Agora clique em uma classe abaixo para atribuir.' : 'Selecione um membro ou clique diretamente no destino.'}</small>
        </div>
        <div class="member-chips-grid">
          ${
            unassigned.length === 0
              ? '<div class="pool-complete">Todos os atributos e métodos foram atribuídos corretamente! Clique em <strong>Validar Atributos e Métodos</strong> abaixo.</div>'
              : unassigned
                  .map(
                    (m) => `
                  <div class="member-card ${this.selectedStage2MemberId === m.id ? 'selected' : ''}" data-select-member="${m.id}">
                    <div class="member-card-top">
                      <span class="member-kind kind-${m.kind}">${m.kind}</span>
                      <code>${escapeHtml(m.signature)}</code>
                    </div>
                    <div class="member-quick-targets">
                      ${data.stage2Classes
                        .map(
                          (cls) =>
                            `<button type="button" class="mini-target-btn" data-quick-member="${m.id}" data-quick-class="${cls.id}" title="${escapeHtml(cls.label)}">${escapeHtml(
                              cls.id
                                .replace(/^Pagamento/, '')
                                .replace(/^ProfissionalSaude$/, 'Profiss.')
                                .replace(/^MetodoPagamento$/, 'Metodo')
                            )}</button>`
                        )
                        .join('')}
                    </div>
                  </div>
                `
                  )
                  .join('')
          }
        </div>
      </div>

      <div class="stage2-classes-grid">
        ${data.stage2Classes
          .map((cls) => {
            const members = data.stage2Members.filter((m) => st.stage2Assignments[m.id] === cls.id);
            return `
              <section class="class-dropzone ${this.selectedStage2MemberId ? 'awaiting-drop' : ''}" data-drop-class="${cls.id}">
                <header class="class-dropzone-head">
                  <strong>${escapeHtml(cls.label)}</strong>
                  <small>${escapeHtml(cls.subtitle)}</small>
                </header>
                <ul class="assigned-list">
                  ${
                    members.length === 0
                      ? '<li class="assigned-empty">Nenhum membro atribuído</li>'
                      : members
                          .map(
                            (m) => `
                          <li class="assigned-item">
                            <code>${escapeHtml(m.signature)}</code>
                            <span class="badge badge-ok">✓</span>
                          </li>
                        `
                          )
                          .join('')
                  }
                </ul>
              </section>
            `;
          })
          .join('')}
      </div>
    `;
  }

  bindStage2Events() {
    const fbMap = this.getPhaseFeedbackMap();
    const attemptAssign = (memberId, classId) => {
      const res = this.engine.assignStage2Member(memberId, classId);
      this.selectedStage2MemberId = null;
      fbMap.atributos_metodos = {
        type: res.accepted ? 'success' : 'error',
        title: res.title,
        message: res.message,
        validationMs: res.validationMs,
      };
      this.renderWorkstationModal({ preserveScroll: true });
    };

    this.dom.workstationModal.querySelectorAll('[data-select-member]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-quick-member]')) return;
        const id = card.dataset.selectMember;
        this.selectedStage2MemberId = this.selectedStage2MemberId === id ? null : id;
        this.renderWorkstationModal({ preserveScroll: true });
      });
    });

    this.dom.workstationModal.querySelectorAll('[data-quick-member]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        attemptAssign(btn.dataset.quickMember, btn.dataset.quickClass);
      });
    });

    this.dom.workstationModal.querySelectorAll('[data-drop-class]').forEach((zone) => {
      zone.addEventListener('click', () => {
        if (!this.selectedStage2MemberId) return;
        attemptAssign(this.selectedStage2MemberId, zone.dataset.dropClass);
      });
    });

    this.dom.workstationModal.querySelector('#btn-validate-s2').addEventListener('click', () => {
      const res = this.engine.validateStage2();
      fbMap.atributos_metodos = {
        type: res.passed ? 'success' : 'error',
        title: res.passed ? 'Atributos e Métodos Validados!' : 'Ainda há membros pendentes',
        message: res.summary,
        validationMs: res.validationMs,
      };
      if (res.passed) {
        this.syncSceneProgress(true);
        this.showToast('Etapa 2 concluída! A maquete 3D da mesa já está estabilizada!', 'success');
      }
      this.renderWorkstationModal({ preserveScroll: false });
    });
  }

  // --- Etapa 3 ---
  renderStage3Content() {
    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const fb = this.getPhaseFeedbackMap().encapsulamento;
    const resultById = new Map((fb?.results || []).map((r) => [r.id, r]));
    const nextAction = this.getStageNextAction('encapsulamento');

    return `
      <div class="stage-intro">
        <h3>${escapeHtml(data.stageCopy.s3Title)}</h3>
        <p>${escapeHtml(data.stageCopy.s3Desc)}</p>
      </div>

      ${fb ? this.renderFeedbackBox(fb, nextAction) : ''}

      <div class="encap-list">
        ${data.stage3Members
          .map((item) => {
            const chosen = st.stage3Assignments[item.id] || '';
            const sim = resultById.get(item.id);
            return `
              <article class="encap-row ${sim ? (sim.ok ? 'row-ok' : 'row-error') : ''}">
                <div class="encap-info">
                  <div class="encap-title">
                    <span class="badge badge-neutral">${escapeHtml(item.owner)}</span>
                    <code>${escapeHtml(item.member)}</code>
                  </div>
                  <p class="encap-desc">${escapeHtml(item.context)}</p>
                  <small class="encap-bug">Cenário de teste: ${escapeHtml(item.bugScenario)}</small>
                  ${sim ? `<p class="encap-sim-feedback ${sim.ok ? 'ok' : 'err'}">${sim.ok ? '✔' : '✖'} ${escapeHtml(sim.feedback)}</p>` : ''}
                </div>
                <div class="role-toggle-group" role="group" aria-label="Visibilidade de ${escapeHtml(item.member)}">
                  <button type="button" class="choice-pill ${chosen === 'public' ? 'selected' : ''}" data-s3-id="${item.id}" data-s3-vis="public">Público (+)</button>
                  <button type="button" class="choice-pill ${chosen === 'protected' ? 'selected' : ''}" data-s3-id="${item.id}" data-s3-vis="protected">Protegido (#)</button>
                  <button type="button" class="choice-pill ${chosen === 'private' ? 'selected' : ''}" data-s3-id="${item.id}" data-s3-vis="private">Privado (-)</button>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  bindStage3Events() {
    const fbMap = this.getPhaseFeedbackMap();
    this.dom.workstationModal.querySelectorAll('[data-s3-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.engine.assignStage3Visibility(btn.dataset.s3Id, btn.dataset.s3Vis);
        this.renderWorkstationModal({ preserveScroll: true });
      });
    });

    this.dom.workstationModal.querySelector('#btn-validate-s3').addEventListener('click', () => {
      const res = this.engine.validateStage3();
      fbMap.encapsulamento = {
        type: res.passed ? 'success' : 'error',
        title: res.passed
          ? 'Encapsulamento Aprovado!'
          : 'Vulnerabilidades ou Bloqueios Encontrados',
        message: res.summary,
        results: res.results,
        validationMs: res.validationMs,
      };
      if (res.passed) {
        this.syncSceneProgress(true);
        this.showToast('Etapa 3 concluída! Encapsulamento aprovado na auditoria.', 'success');
      }
      this.renderWorkstationModal({ preserveScroll: false });
    });
  }

  // --- Etapa 4 ---
  renderStage4Content() {
    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const fb = this.getPhaseFeedbackMap().refatoracao;
    const stepResMap = new Map((fb?.stepResults || []).map((r) => [r.stepId, r]));
    const nextAction = this.getStageNextAction('refatoracao');

    return `
      <div class="stage-intro">
        <h3>${escapeHtml(data.stageCopy.s4Title)}</h3>
        <p>${escapeHtml(data.stageCopy.s4Desc)}</p>
      </div>

      ${fb ? this.renderFeedbackBox(fb, nextAction) : ''}

      <div class="code-compare-grid">
        <div class="code-pane">
          <div class="code-pane-head legacy">Antes — Código Legado</div>
          <pre class="code-block"><code>${escapeHtml(data.stage4LegacyCode)}</code></pre>
        </div>
        <div class="code-pane">
          <div class="code-pane-head refactored">Depois — Preview da Sua Refatoração (POO)</div>
          <pre class="code-block"><code>${escapeHtml(this.engine.buildStage4PreviewCode())}</code></pre>
        </div>
      </div>

      <div class="refactor-steps-list">
        ${data.stage4Steps
          .map((step) => {
            const chosenId = st.stage4Selections[step.id];
            const res = stepResMap.get(step.id);
            return `
              <article class="refactor-step-card ${res ? (res.ok ? 'row-ok' : 'row-error') : ''}">
                <h4>${escapeHtml(step.title)}</h4>
                <p>${escapeHtml(step.prompt)}</p>
                <div class="refactor-options">
                  ${step.options
                    .map(
                      (opt) => `
                    <label class="refactor-option ${chosenId === opt.id ? 'selected' : ''}">
                      <input type="radio" name="ref-${step.id}" value="${opt.id}" ${chosenId === opt.id ? 'checked' : ''} data-s4-step="${step.id}" />
                      <span>${escapeHtml(opt.label)}</span>
                    </label>
                  `
                    )
                    .join('')}
                </div>
                ${res ? `<p class="encap-sim-feedback ${res.ok ? 'ok' : 'err'}">${res.ok ? '✔' : '✖'} ${escapeHtml(res.feedback)}</p>` : ''}
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  bindStage4Events() {
    const fbMap = this.getPhaseFeedbackMap();
    this.dom.workstationModal.querySelectorAll('[data-s4-step]').forEach((input) => {
      input.addEventListener('change', () => {
        this.engine.selectStage4Option(input.dataset.s4Step, input.value);
        this.renderWorkstationModal({ preserveScroll: true });
      });
    });

    this.dom.workstationModal.querySelector('#btn-validate-s4').addEventListener('click', () => {
      const res = this.engine.validateStage4();
      fbMap.refatoracao = {
        type: res.passed ? 'success' : 'error',
        title: res.passed
          ? 'Refatoração Aprovada — Projeto Entregue!'
          : 'Ajuste as Decisões de Refatoração',
        message: res.summary,
        stepResults: res.stepResults,
        validationMs: res.validationMs,
      };
      if (res.passed) {
        this.syncSceneProgress(true);
        if (res.phaseCompleted) {
          const data = this.engine.getPhaseData();
          this.showToast(`Parabéns! ${data.title} concluída!`, 'success');
          this.openModal('victory');
          return;
        }
      }
      this.renderWorkstationModal({ preserveScroll: false });
    });
  }

  renderFeedbackBox(fb, nextAction = null) {
    const showAction = fb.type === 'success' && nextAction;
    const actionBtnHtml = showAction
      ? nextAction.openVictory
        ? `<button type="button" class="btn btn-success feedback-next-btn" data-ws-open-victory="true">${escapeHtml(nextAction.label)}</button>`
        : `<button type="button" class="btn btn-success feedback-next-btn" data-ws-next-stage="${nextAction.nextStage}">${escapeHtml(nextAction.label)}</button>`
      : '';

    return `
      <div class="feedback-callout tone-${fb.type}" role="status" aria-live="polite">
        <div class="feedback-callout-main">
          <div class="feedback-callout-content">
            <div class="feedback-callout-head">
              <strong>${escapeHtml(fb.title)}</strong>
              ${typeof fb.validationMs === 'number' ? `<span class="validation-tag">validação: ${fb.validationMs.toFixed(1)} ms</span>` : ''}
            </div>
            <p>${escapeHtml(fb.message)}</p>
          </div>
          ${actionBtnHtml ? `<div class="feedback-callout-action">${actionBtnHtml}</div>` : ''}
        </div>
        ${
          fb.details && fb.details.length
            ? `<ul class="feedback-list">${fb.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>`
            : ''
        }
      </div>
    `;
  }

  // ---------------------------------------------------------------------------
  // Modal 4: Conclusão da Fase (com transição direta para Fase 2 e Fase 3!)
  // ---------------------------------------------------------------------------
  renderVictoryModal() {
    const data = this.engine.getPhaseData();
    const st = this.engine.getState();
    const elapsed = formatDurationShort(this.telemetry.getSessionElapsedMs());
    const nextPhaseId = this.engine.getNextPhaseId();
    const nextPhaseData = nextPhaseId ? this.engine.getPhaseData(nextPhaseId) : null;
    const allCompleted = this.engine.areAllPhasesCompleted();

    this.dom.victoryModal.innerHTML = `
      <div class="modal-card victory-card" role="dialog" aria-modal="true" aria-labelledby="victory-title">
        <header class="modal-header">
          <div>
            <p class="modal-kicker">Entrega Concluída • ${escapeHtml(data.clientName)}</p>
            <h2 id="victory-title">
              ${allCompleted ? '🏆 Graduação Concluída — Todas as 3 Fases!' : `${escapeHtml(data.shortTitle)} Concluída com Sucesso!`}
            </h2>
          </div>
          <button type="button" class="icon-btn" id="victory-close" aria-label="Fechar resumo">✕</button>
        </header>

        <div class="modal-body">
          <p class="victory-lead">${escapeHtml(data.victoryLead)}</p>

          <div class="victory-stats-grid">
            <div class="victory-stat">
              <span>Tempo da Sessão</span>
              <strong>${elapsed}</strong>
            </div>
            <div class="victory-stat">
              <span>Dicas na Fase</span>
              <strong>${st.sessionStats.hintsOpened}</strong>
            </div>
            <div class="victory-stat">
              <span>Erros Corrigidos</span>
              <strong>${st.sessionStats.errorsCount}</strong>
            </div>
            <div class="victory-stat">
              <span>Fases Concluídas</span>
              <strong>${this.engine.getAllPhasesStatus().filter((p) => p.phaseCompleted).length} / 3</strong>
            </div>
          </div>

          <div class="victory-concepts">
            ${data.victoryConcepts.map((c) => `<span class="badge badge-ok">✔ ${escapeHtml(c)}</span>`).join('')}
          </div>
        </div>

        <footer class="modal-footer">
          <button type="button" class="btn btn-secondary" id="victory-review-uml">Ver Diagrama UML Final</button>
          <div class="footer-right-group">
            <button type="button" class="btn btn-ghost" id="victory-explore">Explorar Escritório 3D</button>
            ${
              nextPhaseData
                ? `<button type="button" class="btn btn-primary" id="victory-next-phase">Iniciar ${escapeHtml(nextPhaseData.shortTitle)} →</button>`
                : ''
            }
          </div>
        </footer>
      </div>
    `;

    this.dom.victoryModal
      .querySelector('#victory-close')
      .addEventListener('click', () => this.closeAllModals());
    this.dom.victoryModal
      .querySelector('#victory-explore')
      .addEventListener('click', () => this.closeAllModals());
    this.dom.victoryModal.querySelector('#victory-review-uml').addEventListener('click', () => {
      this.openNotebook('uml');
    });

    const nextBtn = this.dom.victoryModal.querySelector('#victory-next-phase');
    if (nextBtn && nextPhaseId) {
      nextBtn.addEventListener('click', () => {
        this.switchPhase(nextPhaseId, true);
      });
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__bytecraftApp = new ByteCraftApp();
});
