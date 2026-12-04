import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TelemetryService, computeAnalyticsKpis } from '../js/telemetry.js';
import { APP_CONFIG, setWorkerBaseUrlOverride } from '../js/config.js';

describe('TelemetryService — Coleta, fila offline, envio e KPIs', () => {
  let service;

  beforeEach(() => {
    localStorage.clear();
    setWorkerBaseUrlOverride('');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => ({ ok: true, accepted: 1 }),
      })
    );
    service = new TelemetryService();
  });

  afterEach(() => {
    if (service?.flushTimer) {
      window.clearInterval(service.flushTimer);
    }
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('inicializa sessão única no localStorage e permite alterar fase ativa', () => {
    expect(service.sessionId).toMatch(/^ses_/);
    expect(service.getPhase()).toBe('fase_1_petshop');

    service.setPhase('fase_2_pagamentos');
    expect(service.getPhase()).toBe('fase_2_pagamentos');

    const snapshot = service.getLocalSnapshot();
    expect(snapshot.sessions).toHaveLength(1);
    expect(snapshot.sessions[0].sessionId).toBe(service.sessionId);
  });

  it('registra eventos localmente, atualiza contadores da sessão e notifica listeners', () => {
    const listener = vi.fn();
    const unsub = service.onStatusChange(listener);

    service.trackSessionStart();
    service.trackEvent({
      etapa: 'heranca_classes',
      tipoEvento: 'hint_opened',
      dicaNivel: 1,
    });
    service.trackEvent({
      etapa: 'heranca_classes',
      tipoEvento: 'attempt_error',
      sucesso: false,
      tentativaNum: 1,
      categoriaErro: 'heranca_especializacao',
      descricaoErro: 'Classificou Veterinario como subclasse',
      validationMs: 1.456,
    });
    service.trackEvent({
      etapa: 'refatoracao',
      tipoEvento: 'phase_completed',
      sucesso: true,
    });

    const snapshot = service.getLocalSnapshot();
    expect(snapshot.events).toHaveLength(4);
    expect(snapshot.sessions[0].hintsOpened).toBe(1);
    expect(snapshot.sessions[0].totalErrors).toBe(1);
    expect(snapshot.sessions[0].completed).toBe(true);
    expect(listener).toHaveBeenCalled();

    unsub();
  });

  it('registra evento de acessibilidade somente quando há alteração de estado', () => {
    service.setAccessibilityState(
      { highContrast: true, largeFont: false },
      true,
      'heranca_classes'
    );
    service.setAccessibilityState(
      { highContrast: true, largeFont: false },
      true,
      'heranca_classes'
    );

    const accEvents = service
      .getLocalSnapshot()
      .events.filter((e) => e.tipoEvento === 'accessibility_toggled');
    expect(accEvents).toHaveLength(1);
    expect(service.getLocalSnapshot().sessions[0].usedHighContrast).toBe(true);
  });

  it('mantém fila de reenvio em caso de falha HTTP e limpa somente itens enviados no sucesso', async () => {
    // 1. Falha de rede preserva fila
    fetch.mockRejectedValueOnce(new Error('Network down'));
    service.trackEvent({ etapa: 'heranca_classes', tipoEvento: 'attempt_success', sucesso: true });
    await vi.waitFor(() => {
      expect(service.isFlushing).toBe(false);
    });
    expect(service.getSyncStatus().pendingCount).toBe(1);

    // 2. Sucesso no retry esvazia fila
    fetch.mockResolvedValueOnce({ ok: true, status: 201 });
    const res = await service.flushQueue();
    expect(res.sent).toBe(1);
    expect(res.remaining).toBe(0);
    expect(service.getSyncStatus().pendingCount).toBe(0);
  });

  it('envia fila pendente usando navigator.sendBeacon no encerramento da página', () => {
    const sendBeacon = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, 'sendBeacon', {
      value: sendBeacon,
      configurable: true,
    });

    // Enfileira diretamente sem disparar fetch imediato
    service.enqueueForRemote({
      eventId: 'evt_beacon_1',
      sessionId: service.sessionId,
      etapa: 'reuniao_chefe',
      tipoEvento: 'session_start',
    });

    const sent = service.flushWithBeacon();
    expect(sent).toBe(true);
    expect(sendBeacon).toHaveBeenCalledTimes(1);
    expect(service.getSyncStatus().pendingCount).toBe(0);
  });

  it('limpa dados locais preservando ou removendo sessão atual', () => {
    service.trackSessionStart();
    expect(service.getLocalSnapshot().events.length).toBeGreaterThan(0);

    service.clearLocalData(true);
    expect(service.getLocalSnapshot().events).toHaveLength(0);
    expect(service.getLocalSnapshot().sessions).toHaveLength(1);

    service.clearLocalData(false);
    expect(service.getLocalSnapshot().sessions).toHaveLength(0);
  });

  it('mede tempo de etapa e conta tentativas por (fase, etapa)', () => {
    service.markStageStart('heranca_classes', 'fase_1_petshop');
    expect(service.getStageElapsedMs('heranca_classes', 'fase_1_petshop')).toBeGreaterThanOrEqual(
      0
    );
    expect(service.getStageElapsedMs('etapa_nunca_iniciada')).toBe(0);

    expect(service.incrementStageAttempt('heranca_classes', 'fase_1_petshop')).toBe(1);
    expect(service.incrementStageAttempt('heranca_classes', 'fase_1_petshop')).toBe(2);
    expect(service.getStageAttempts('heranca_classes', 'fase_1_petshop')).toBe(2);
    expect(service.getStageAttempts('heranca_classes', 'fase_2_pagamentos')).toBe(0);
  });
});

describe('computeAnalyticsKpis — Cálculo consolidado de KPIs pedagógicos', () => {
  it('retorna zeros seguros para dataset vazio', () => {
    const k = computeAnalyticsKpis([], []);
    expect(k.totalSessions).toBe(0);
    expect(k.phaseCompletionRate).toBe(0);
    expect(k.avgSessionDurationMs).toBe(0);
    expect(k.avgHintsPerSession).toBe(0);
    expect(k.avgValidationMs).toBe(0);
    expect(k.accessibility.usageRate).toBe(0);
    expect(k.stageMetrics).toHaveLength(APP_CONFIG.stages.length);
  });

  it('calcula taxas de conclusão, erros por categoria, acessibilidade e métricas por fase/etapa', () => {
    const sessions = [
      {
        sessionId: 's1',
        completed: true,
        totalDurationMs: 120000,
        usedHighContrast: true,
        usedLargeFont: false,
      },
      {
        sessionId: 's2',
        completed: false,
        totalDurationMs: 60000,
        usedHighContrast: false,
        usedLargeFont: true,
      },
    ];
    const events = [
      {
        sessionId: 's1',
        fase: 'fase_1_petshop',
        etapa: 'reuniao_chefe',
        tipoEvento: 'meeting_completed',
        stageDurationMs: 15000,
      },
      {
        sessionId: 's1',
        fase: 'fase_1_petshop',
        etapa: 'heranca_classes',
        tipoEvento: 'attempt_error',
        categoriaErro: 'heranca_especializacao',
        validationMs: 1.5,
      },
      {
        sessionId: 's1',
        fase: 'fase_1_petshop',
        etapa: 'heranca_classes',
        tipoEvento: 'attempt_success',
        tentativaNum: 2,
        stageDurationMs: 30000,
        validationMs: 0.5,
      },
      {
        sessionId: 's1',
        fase: 'fase_1_petshop',
        etapa: 'refatoracao',
        tipoEvento: 'phase_completed',
      },
      {
        sessionId: 's2',
        fase: 'fase_2_pagamentos',
        etapa: 'encapsulamento',
        tipoEvento: 'hint_opened',
        dicaNivel: 1,
      },
      {
        sessionId: 's2',
        fase: 'fase_2_pagamentos',
        etapa: 'encapsulamento',
        tipoEvento: 'attempt_error',
        categoriaErro: 'categoria_desconhecida',
      },
    ];

    const k = computeAnalyticsKpis(sessions, events);
    expect(k.totalSessions).toBe(2);
    expect(k.completedSessions).toBe(1);
    expect(k.phaseCompletionRate).toBe(50);
    expect(k.avgSessionDurationMs).toBe(90000);
    expect(k.totalHints).toBe(1);
    expect(k.avgHintsPerSession).toBe(0.5);
    expect(k.avgValidationMs).toBe(1);
    expect(k.accessibility.anyAccessibilitySessions).toBe(2);
    expect(k.accessibility.usageRate).toBe(100);
    expect(k.errorDistribution).toEqual({
      heranca_especializacao: 1,
      encapsulamento_visibilidade: 0,
      refatoracao_duplicacao: 0,
      outro: 1,
    });

    const fase1 = k.phaseMetrics.find((p) => p.fase === 'fase_1_petshop');
    expect(fase1.completedSessions).toBe(1);
    expect(fase1.completionRate).toBe(100);

    const stage1 = k.stageMetrics.find((s) => s.etapa === 'heranca_classes');
    expect(stage1.avgAttemptsToSuccess).toBe(2);
    expect(stage1.avgDurationMs).toBe(30000);
  });
});
