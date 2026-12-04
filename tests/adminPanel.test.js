import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AdminPanel } from '../js/adminPanel.js';
import { setWorkerBaseUrlOverride } from '../js/config.js';

function createMockTelemetryForAdmin() {
  return {
    getSyncStatus: vi.fn(() => ({
      sessionId: 'ses_local_1',
      workerConfigured: true,
      workerUrl: 'https://worker.example.dev',
      pendingCount: 2,
      online: true,
    })),
    flushQueue: vi.fn().mockResolvedValue({ sent: 0 }),
    getLocalSnapshot: vi.fn(() => ({
      sessions: [
        {
          sessionId: 'ses_local_1',
          fase: 'fase_1_petshop',
          startedAt: '2026-12-01T10:00:00.000Z',
          completed: true,
          totalDurationMs: 45000,
          totalErrors: 1,
          hintsOpened: 1,
          usedHighContrast: true,
          usedLargeFont: false,
          isTest: true,
          origin: 'http://localhost:8080',
        },
      ],
      events: [
        {
          eventId: 'evt_local_1',
          sessionId: 'ses_local_1',
          timestamp: '2026-12-01T10:01:00.000Z',
          fase: 'fase_1_petshop',
          etapa: 'heranca_classes',
          tipoEvento: 'attempt_error',
          categoriaErro: 'heranca_especializacao',
          descricaoErro: 'Erro com vírgula, "aspas" e detalhe',
          validationMs: 0.8,
          isTest: true,
        },
      ],
    })),
    clearLocalData: vi.fn(),
  };
}

describe('AdminPanel — Autenticação, mescla D1/local, filtros e exportações', () => {
  let root;
  let telemetry;
  let onClose;
  let panel;

  beforeEach(() => {
    localStorage.clear();
    setWorkerBaseUrlOverride('https://worker.example.dev');
    root = document.createElement('div');
    root.className = 'modal-backdrop hidden';
    document.body.appendChild(root);
    telemetry = createMockTelemetryForAdmin();
    onClose = vi.fn();
    panel = new AdminPanel(root, telemetry, onClose);
  });

  afterEach(() => {
    root.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('abre tela de autenticação bloqueada e fecha chamando callback onClose', () => {
    panel.open();
    expect(panel.isOpen).toBe(true);
    expect(root.classList.contains('hidden')).toBe(false);
    expect(root.querySelector('#admin-auth-form')).not.toBeNull();

    root.querySelector('#admin-close-btn').click();
    expect(panel.isOpen).toBe(false);
    expect(root.classList.contains('hidden')).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('valida URL e ADMIN_KEY vazios e exibe mensagens de erro 401/503 do Worker', async () => {
    panel.open();

    await panel.connectRemoteAndLoad('', 'chave');
    expect(panel.statusTone).toBe('warning');

    await panel.connectRemoteAndLoad('https://worker.example.dev', '');
    expect(panel.statusTone).toBe('warning');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({
          error: 'Segredo ADMIN_KEY ainda não configurado no Cloudflare Worker.',
        }),
      })
    );
    await panel.connectRemoteAndLoad('https://worker.example.dev', 'secret');
    expect(panel.statusTone).toBe('error');
    expect(panel.statusMessage).toContain('ADMIN_KEY ainda não configurado');
  });

  it('conecta ao Cloudflare D1, mescla sem duplicatas com localStorage e renderiza abas', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          sessions: [
            {
              sessionId: 'ses_remote_1',
              fase: 'fase_2_pagamentos',
              startedAt: '2026-12-02T12:00:00.000Z',
              completed: false,
              totalDurationMs: 90000,
              totalErrors: 0,
              hintsOpened: 2,
              usedHighContrast: false,
              usedLargeFont: true,
              isTest: false,
            },
          ],
          events: [
            {
              eventId: 'evt_local_1', // mesmo eventId para validar deduplicação priorizando D1
              sessionId: 'ses_local_1',
              timestamp: '2026-12-01T10:01:00.000Z',
              fase: 'fase_1_petshop',
              etapa: 'heranca_classes',
              tipoEvento: 'attempt_error',
              categoriaErro: 'heranca_especializacao',
              descricaoErro: 'Registro já sincronizado no D1',
            },
            {
              eventId: 'evt_remote_2',
              sessionId: 'ses_remote_1',
              timestamp: '2026-12-02T12:05:00.000Z',
              fase: 'fase_2_pagamentos',
              etapa: 'encapsulamento',
              tipoEvento: 'hint_opened',
              dicaNivel: 2,
            },
          ],
        }),
      })
    );

    panel.open();
    await panel.connectRemoteAndLoad('https://worker.example.dev', 'minha-chave');

    expect(panel.mode).toBe('remote_merged');
    expect(panel.dataset.sessions).toHaveLength(2);
    expect(panel.dataset.events).toHaveLength(2);
    expect(panel.dataset.events.find((e) => e.eventId === 'evt_local_1').source).toBe(
      'cloudflare_d1'
    );

    // Alterna abas
    root.querySelector('[data-admin-tab="sessions"]').click();
    expect(root.textContent).toContain('ses_remote_1');

    root.querySelector('[data-admin-tab="events"]').click();
    expect(root.textContent).toContain('Dica nível 2');
  });

  it('suporta Modo Local offline, filtros e geração de relatórios TXT e CSV com BOM UTF-8', () => {
    panel.open();
    root.querySelector('#admin-local-only-btn').click();
    expect(panel.mode).toBe('local_only');

    const filtered = panel.getFilteredData();
    const txt = panel.buildTxtReport(filtered);
    expect(txt).toContain('BYTECRAFT SOLUTIONS — RELATÓRIO DE ANÁLISE');
    expect(txt).toContain('Sessões registradas: 1');

    const csv = panel.buildCsvContent(filtered.events);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"Erro com vírgula, ""aspas"" e detalhe"');

    // Aplica filtro que não encontra resultados
    panel.filters.fase = 'fase_3_clinica';
    expect(panel.getFilteredData().events).toHaveLength(0);
  });

  it('limpa dados locais ao confirmar clearTestData em modo local', async () => {
    vi.stubGlobal(
      'confirm',
      vi.fn(() => true)
    );
    panel.open();
    panel.loadLocalOnly();

    await panel.clearTestData();
    expect(telemetry.clearLocalData).toHaveBeenCalledWith(true);
    expect(panel.statusTone).toBe('success');
  });
});
