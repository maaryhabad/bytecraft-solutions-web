/**
 * ByteCraft Solutions — Módulo de Telemetria Pedagógica e Persistência
 *
 * Responsabilidades:
 * - Gerar sessionId e eventId únicos
 * - Registrar eventos de jogabilidade e aprendizado com timestamp ISO
 * - Medir tempo gasto por etapa/sessão e tempo de validação (validationMs)
 * - Persistir localmente em localStorage (fallback garantido + fila de reenvio)
 * - Enviar automaticamente de forma assíncrona ao Cloudflare Worker (fetch keepalive / sendBeacon)
 */

import { APP_CONFIG, getWorkerBaseUrl } from './config.js';

function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export class TelemetryService {
  constructor() {
    this.sessionId = `ses_${generateUuid().slice(0, 12)}`;
    this.fase = APP_CONFIG.currentPhaseId;
    this.sessionStartedAtIso = new Date().toISOString();
    this.sessionStartPerf = performance.now();
    this.stageStartPerf = new Map();
    this.stageAttempts = new Map();
    this.accessibility = { highContrast: false, largeFont: false };
    this.isTest = this.detectTestSession();
    this.isFlushing = false;
    this.flushTimer = null;
    this.listeners = new Set();

    this.initLocalSessionRecord();
    this.bindLifecycleEvents();
  }

  detectTestSession() {
    try {
      const host = window.location.hostname || '';
      const params = new URLSearchParams(window.location.search);
      if (params.get('test') === '1' || params.get('modo') === 'teste') return true;
      return host === 'localhost' || host === '127.0.0.1' || host === '';
    } catch {
      return false;
    }
  }

  onStatusChange(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  emitStatus() {
    const status = this.getSyncStatus();
    for (const cb of this.listeners) {
      try {
        cb(status);
      } catch {
        // Evita que erro de listener quebre a telemetria
      }
    }
  }

  getSyncStatus() {
    const queue = safeReadJson(APP_CONFIG.telemetry.storageQueueKey, []);
    const workerUrl = getWorkerBaseUrl();
    return {
      sessionId: this.sessionId,
      workerConfigured: Boolean(workerUrl),
      workerUrl,
      pendingCount: queue.length,
      online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    };
  }

  initLocalSessionRecord() {
    const sessions = safeReadJson(APP_CONFIG.telemetry.storageSessionsKey, {});
    sessions[this.sessionId] = {
      sessionId: this.sessionId,
      fase: this.fase,
      appVersion: APP_CONFIG.appVersion,
      startedAt: this.sessionStartedAtIso,
      lastSeenAt: this.sessionStartedAtIso,
      completed: false,
      completedAt: null,
      totalDurationMs: 0,
      hintsOpened: 0,
      totalErrors: 0,
      totalSuccesses: 0,
      usedHighContrast: false,
      usedLargeFont: false,
      isTest: this.isTest,
      origin: typeof window !== 'undefined' ? window.location.origin : '',
      source: 'local_storage',
    };
    safeWriteJson(APP_CONFIG.telemetry.storageSessionsKey, sessions);
  }

  bindLifecycleEvents() {
    if (typeof window === 'undefined') return;

    this.flushTimer = window.setInterval(() => {
      this.flushQueue();
    }, APP_CONFIG.telemetry.flushIntervalMs);

    window.addEventListener('online', () => {
      this.flushQueue();
      this.emitStatus();
    });

    window.addEventListener('offline', () => {
      this.emitStatus();
    });

    const beaconFlush = () => this.flushWithBeacon();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        beaconFlush();
      }
    });
    window.addEventListener('pagehide', beaconFlush);
  }

  setAccessibilityState({ highContrast, largeFont }, recordEvent = false, currentStage = 'reuniao_chefe') {
    const prevHigh = this.accessibility.highContrast;
    const prevLarge = this.accessibility.largeFont;
    this.accessibility = {
      highContrast: Boolean(highContrast),
      largeFont: Boolean(largeFont),
    };

    if (recordEvent && (prevHigh !== this.accessibility.highContrast || prevLarge !== this.accessibility.largeFont)) {
      this.trackEvent({
        etapa: currentStage,
        tipoEvento: 'accessibility_toggled',
        metadata: {
          highContrast: this.accessibility.highContrast,
          largeFont: this.accessibility.largeFont,
        },
      });
    }
  }

  markStageStart(etapa) {
    if (!this.stageStartPerf.has(etapa)) {
      this.stageStartPerf.set(etapa, performance.now());
    }
  }

  getStageElapsedMs(etapa) {
    const start = this.stageStartPerf.get(etapa);
    if (typeof start !== 'number') return 0;
    return Math.max(0, Math.round(performance.now() - start));
  }

  getSessionElapsedMs() {
    return Math.max(0, Math.round(performance.now() - this.sessionStartPerf));
  }

  incrementStageAttempt(etapa) {
    const next = (this.stageAttempts.get(etapa) || 0) + 1;
    this.stageAttempts.set(etapa, next);
    return next;
  }

  getStageAttempts(etapa) {
    return this.stageAttempts.get(etapa) || 0;
  }

  trackSessionStart() {
    this.markStageStart('reuniao_chefe');
    return this.trackEvent({
      etapa: 'reuniao_chefe',
      tipoEvento: 'session_start',
      metadata: {
        viewport: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'unknown',
      },
    });
  }

  trackEvent({
    etapa,
    tipoEvento,
    sucesso = null,
    tentativaNum = null,
    categoriaErro = null,
    descricaoErro = null,
    dicaNivel = null,
    validationMs = null,
    metadata = null,
  }) {
    const nowIso = new Date().toISOString();
    const sessionDurationMs = this.getSessionElapsedMs();
    const stageDurationMs = this.getStageElapsedMs(etapa);

    const eventRecord = {
      eventId: `evt_${generateUuid().slice(0, 14)}`,
      sessionId: this.sessionId,
      timestamp: nowIso,
      fase: this.fase,
      appVersion: APP_CONFIG.appVersion,
      etapa: etapa || 'reuniao_chefe',
      tipoEvento,
      sucesso,
      tentativaNum,
      categoriaErro,
      descricaoErro,
      dicaNivel,
      stageDurationMs,
      sessionDurationMs,
      validationMs: typeof validationMs === 'number' ? Number(validationMs.toFixed(2)) : null,
      accessibilityHighContrast: this.accessibility.highContrast,
      accessibilityLargeFont: this.accessibility.largeFont,
      isTest: this.isTest,
      metadata,
      source: 'local_storage',
    };

    this.saveLocalArchive(eventRecord);
    this.enqueueForRemote(eventRecord);
    this.emitStatus();

    // Tenta envio imediato assíncrono em segundo plano
    this.flushQueue();
    return eventRecord;
  }

  saveLocalArchive(eventRecord) {
    const events = safeReadJson(APP_CONFIG.telemetry.storageEventsKey, []);
    events.push(eventRecord);
    if (events.length > APP_CONFIG.telemetry.maxLocalEvents) {
      events.splice(0, events.length - APP_CONFIG.telemetry.maxLocalEvents);
    }
    safeWriteJson(APP_CONFIG.telemetry.storageEventsKey, events);

    const sessions = safeReadJson(APP_CONFIG.telemetry.storageSessionsKey, {});
    const current = sessions[this.sessionId] || {
      sessionId: this.sessionId,
      fase: this.fase,
      appVersion: APP_CONFIG.appVersion,
      startedAt: this.sessionStartedAtIso,
      lastSeenAt: eventRecord.timestamp,
      completed: false,
      completedAt: null,
      totalDurationMs: 0,
      hintsOpened: 0,
      totalErrors: 0,
      totalSuccesses: 0,
      usedHighContrast: false,
      usedLargeFont: false,
      isTest: this.isTest,
      origin: typeof window !== 'undefined' ? window.location.origin : '',
      source: 'local_storage',
    };

    current.lastSeenAt = eventRecord.timestamp;
    current.totalDurationMs = Math.max(current.totalDurationMs || 0, eventRecord.sessionDurationMs || 0);
    if (eventRecord.tipoEvento === 'phase_completed') {
      current.completed = true;
      current.completedAt = eventRecord.timestamp;
    }
    if (eventRecord.tipoEvento === 'hint_opened') current.hintsOpened += 1;
    if (eventRecord.tipoEvento === 'attempt_error') current.totalErrors += 1;
    if (eventRecord.tipoEvento === 'attempt_success') current.totalSuccesses += 1;
    if (eventRecord.accessibilityHighContrast) current.usedHighContrast = true;
    if (eventRecord.accessibilityLargeFont) current.usedLargeFont = true;

    sessions[this.sessionId] = current;
    safeWriteJson(APP_CONFIG.telemetry.storageSessionsKey, sessions);
  }

  enqueueForRemote(eventRecord) {
    const queue = safeReadJson(APP_CONFIG.telemetry.storageQueueKey, []);
    queue.push(eventRecord);
    if (queue.length > 500) {
      queue.splice(0, queue.length - 500);
    }
    safeWriteJson(APP_CONFIG.telemetry.storageQueueKey, queue);
  }

  async flushQueue() {
    const workerUrl = getWorkerBaseUrl();
    if (!workerUrl || this.isFlushing) return { sent: 0, skipped: true };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { sent: 0, offline: true };
    }

    const queue = safeReadJson(APP_CONFIG.telemetry.storageQueueKey, []);
    if (queue.length === 0) return { sent: 0 };

    this.isFlushing = true;
    const batch = queue.slice(0, APP_CONFIG.telemetry.maxBatchSize);

    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), APP_CONFIG.telemetry.requestTimeoutMs);

      const response = await fetch(`${workerUrl}${APP_CONFIG.endpoints.events}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: batch }),
        keepalive: true,
        signal: controller.signal,
      });

      window.clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Remove somente os itens efetivamente enviados (idempotente)
      const sentIds = new Set(batch.map((e) => e.eventId));
      const latestQueue = safeReadJson(APP_CONFIG.telemetry.storageQueueKey, []);
      const remaining = latestQueue.filter((e) => !sentIds.has(e.eventId));
      safeWriteJson(APP_CONFIG.telemetry.storageQueueKey, remaining);
      this.emitStatus();
      return { sent: batch.length, remaining: remaining.length };
    } catch {
      // Mantém na fila para reenvio automático posterior
      this.emitStatus();
      return { sent: 0, failed: true };
    } finally {
      this.isFlushing = false;
    }
  }

  flushWithBeacon() {
    const workerUrl = getWorkerBaseUrl();
    if (!workerUrl || typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') {
      return false;
    }
    const queue = safeReadJson(APP_CONFIG.telemetry.storageQueueKey, []);
    if (queue.length === 0) return false;

    const batch = queue.slice(0, APP_CONFIG.telemetry.maxBatchSize);
    const payload = JSON.stringify({ events: batch });
    // Usa text/plain para evitar preflight CORS no sendBeacon
    const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
    const queued = navigator.sendBeacon(`${workerUrl}${APP_CONFIG.endpoints.events}`, blob);
    if (queued) {
      const sentIds = new Set(batch.map((e) => e.eventId));
      const remaining = queue.filter((e) => !sentIds.has(e.eventId));
      safeWriteJson(APP_CONFIG.telemetry.storageQueueKey, remaining);
    }
    return queued;
  }

  /**
   * Retorna todas as sessões e eventos armazenados localmente no navegador.
   */
  getLocalSnapshot() {
    const sessionsMap = safeReadJson(APP_CONFIG.telemetry.storageSessionsKey, {});
    const sessions = Object.values(sessionsMap).sort((a, b) =>
      String(b.startedAt || '').localeCompare(String(a.startedAt || ''))
    );
    const events = safeReadJson(APP_CONFIG.telemetry.storageEventsKey, []).sort((a, b) =>
      String(b.timestamp || '').localeCompare(String(a.timestamp || ''))
    );
    return { sessions, events };
  }

  /**
   * Limpa os dados armazenados localmente (usado pelo Painel Admin).
   */
  clearLocalData(keepCurrentSession = true) {
    safeWriteJson(APP_CONFIG.telemetry.storageQueueKey, []);
    safeWriteJson(APP_CONFIG.telemetry.storageEventsKey, []);
    safeWriteJson(APP_CONFIG.telemetry.storageSessionsKey, {});
    if (keepCurrentSession) {
      this.initLocalSessionRecord();
    }
    this.emitStatus();
  }
}

/**
 * Calcula KPIs consolidados a partir de listas de sessões e eventos
 * (compatível com o formato retornado pelo Cloudflare Worker).
 */
export function computeAnalyticsKpis(sessions, events) {
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((s) => s.completed).length;
  const phaseCompletionRate =
    totalSessions > 0 ? Number(((completedSessions / totalSessions) * 100).toFixed(1)) : 0;

  const durations = sessions.map((s) => Number(s.totalDurationMs || 0)).filter((d) => d > 0);
  const avgSessionDurationMs =
    durations.length > 0 ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;

  const totalHints = events.filter((e) => e.tipoEvento === 'hint_opened').length;
  const avgHintsPerSession = totalSessions > 0 ? Number((totalHints / totalSessions).toFixed(2)) : 0;

  const validationTimes = events
    .map((e) => e.validationMs)
    .filter((v) => typeof v === 'number' && Number.isFinite(v));
  const avgValidationMs =
    validationTimes.length > 0
      ? Number((validationTimes.reduce((a, b) => a + b, 0) / validationTimes.length).toFixed(2))
      : 0;

  const highContrastSessions = sessions.filter((s) => s.usedHighContrast).length;
  const largeFontSessions = sessions.filter((s) => s.usedLargeFont).length;
  const anyAccessibilitySessions = sessions.filter((s) => s.usedHighContrast || s.usedLargeFont).length;

  const errorDistribution = {
    heranca_especializacao: 0,
    encapsulamento_visibilidade: 0,
    refatoracao_duplicacao: 0,
    outro: 0,
  };

  for (const ev of events) {
    if (ev.tipoEvento === 'attempt_error') {
      const key =
        ev.categoriaErro && errorDistribution[ev.categoriaErro] !== undefined
          ? ev.categoriaErro
          : 'outro';
      errorDistribution[key] += 1;
    }
  }

  const stageMetrics = APP_CONFIG.stages.map((stage) => {
    const stageEvents = events.filter((e) => e.etapa === stage.id);
    const completionType = stage.id === 'reuniao_chefe' ? 'meeting_completed' : 'attempt_success';
    const completedSet = new Set(
      stageEvents.filter((e) => e.tipoEvento === completionType).map((e) => e.sessionId)
    );
    const attempts = stageEvents
      .filter((e) => e.tipoEvento === 'attempt_success' && typeof e.tentativaNum === 'number')
      .map((e) => e.tentativaNum);
    const stageDurations = stageEvents
      .filter(
        (e) =>
          (e.tipoEvento === completionType || e.tipoEvento === 'validation_result') &&
          typeof e.stageDurationMs === 'number' &&
          e.stageDurationMs > 0
      )
      .map((e) => e.stageDurationMs);

    return {
      etapa: stage.id,
      label: stage.label,
      completedSessions: completedSet.size,
      completionRate:
        totalSessions > 0 ? Number(((completedSet.size / totalSessions) * 100).toFixed(1)) : 0,
      avgAttemptsToSuccess:
        attempts.length > 0
          ? Number((attempts.reduce((a, b) => a + b, 0) / attempts.length).toFixed(2))
          : 0,
      avgDurationMs:
        stageDurations.length > 0
          ? Math.round(stageDurations.reduce((a, b) => a + b, 0) / stageDurations.length)
          : 0,
      errorsCount: stageEvents.filter((e) => e.tipoEvento === 'attempt_error').length,
      hintsCount: stageEvents.filter((e) => e.tipoEvento === 'hint_opened').length,
    };
  });

  return {
    totalSessions,
    completedSessions,
    phaseCompletionRate,
    totalEvents: events.length,
    totalErrors: Object.values(errorDistribution).reduce((a, b) => a + b, 0),
    totalHints,
    avgHintsPerSession,
    avgSessionDurationMs,
    avgValidationMs,
    accessibility: {
      highContrastSessions,
      largeFontSessions,
      anyAccessibilitySessions,
      usageRate:
        totalSessions > 0 ? Number(((anyAccessibilitySessions / totalSessions) * 100).toFixed(1)) : 0,
    },
    errorDistribution,
    stageMetrics,
  };
}
