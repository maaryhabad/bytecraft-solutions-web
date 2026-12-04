/**
 * ByteCraft Solutions — Cloudflare Worker + Cloudflare D1
 *
 * Endpoints:
 *   GET    /api/health                  -> Status do Worker e conexão com D1
 *   POST   /api/events                  -> Recebe 1 evento ou lote { events: [...] }
 *   GET    /api/metrics                 -> KPIs + sessões + eventos (requer X-Admin-Key)
 *   GET    /api/export?format=txt|csv|json -> Exportação direta (requer X-Admin-Key)
 *   DELETE /api/admin/data?scope=test|all  -> Limpeza de dados de teste (requer X-Admin-Key)
 */

const VALID_STAGES = new Set([
  'reuniao_chefe',
  'caderno',
  'heranca_classes',
  'atributos_metodos',
  'encapsulamento',
  'refatoracao',
]);

const VALID_EVENT_TYPES = new Set([
  'session_start',
  'meeting_completed',
  'hint_opened',
  'attempt_error',
  'attempt_success',
  'validation_result',
  'phase_completed',
  'accessibility_toggled',
]);

const VALID_ERROR_CATEGORIES = new Set([
  'heranca_especializacao',
  'encapsulamento_visibilidade',
  'refatoracao_duplicacao',
  'outro',
]);

const STAGE_ORDER = [
  'reuniao_chefe',
  'heranca_classes',
  'atributos_metodos',
  'encapsulamento',
  'refatoracao',
];

const STAGE_LABELS = {
  reuniao_chefe: 'Reunião com o Chefe',
  caderno: 'Caderno do Trainee',
  heranca_classes: '1. Modelagem & Hierarquia',
  atributos_metodos: '2. Atributos e Métodos',
  encapsulamento: '3. Encapsulamento',
  refatoracao: '4. Refatoração POO',
};

const PHASE_LIST = [
  { id: 'fase_1_petshop', title: 'Fase 1: O caos no PetShop' },
  { id: 'fase_2_pagamentos', title: 'Fase 2: O Labirinto dos Pagamentos' },
  { id: 'fase_3_clinica', title: 'Fase 3: A Crise na Clínica Vida+' },
];

const ERROR_CATEGORY_LABELS = {
  heranca_especializacao: 'Herança, Abstração e Especialização',
  encapsulamento_visibilidade: 'Encapsulamento e Visibilidade',
  refatoracao_duplicacao: 'Refatoração, Acoplamento e Duplicação',
  outro: 'Outro Conceito',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    try {
      if (url.pathname === '/api/health' && request.method === 'GET') {
        const probe = await env.DB.prepare('SELECT 1 AS ok').first();
        return jsonResponse(
          {
            status: 'ok',
            database: probe?.ok === 1 ? 'connected' : 'error',
            timestamp: new Date().toISOString(),
          },
          200,
          corsHeaders
        );
      }

      if (url.pathname === '/api/events' && request.method === 'POST') {
        return await handlePostEvents(request, env, corsHeaders);
      }

      // Rotas administrativas protegidas por X-Admin-Key
      if (
        url.pathname === '/api/metrics' ||
        url.pathname === '/api/export' ||
        url.pathname === '/api/admin/data'
      ) {
        if (!(env.ADMIN_KEY || '').trim()) {
          return jsonResponse(
            {
              error:
                'Segredo ADMIN_KEY ainda não configurado no Cloudflare Worker. Cadastre ADMIN_KEY em Settings > Variables and Secrets (Secret).',
            },
            503,
            corsHeaders
          );
        }

        const authorized = await verifyAdminKey(request, env);
        if (!authorized) {
          return jsonResponse(
            { error: 'Não autorizado. Informe um header X-Admin-Key válido.' },
            401,
            corsHeaders
          );
        }

        if (url.pathname === '/api/metrics' && request.method === 'GET') {
          const payload = await queryMetricsAndRecords(url.searchParams, env);
          return jsonResponse(payload, 200, corsHeaders);
        }

        if (url.pathname === '/api/export' && request.method === 'GET') {
          return await handleExport(url.searchParams, env, corsHeaders);
        }

        if (url.pathname === '/api/admin/data' && request.method === 'DELETE') {
          return await handleDeleteData(url.searchParams, env, corsHeaders);
        }
      }

      return jsonResponse({ error: 'Rota não encontrada.' }, 404, corsHeaders);
    } catch (err) {
      console.error('Worker error:', err);
      return jsonResponse(
        {
          error: 'Erro interno no servidor de telemetria.',
          details: err?.message || 'Unknown error',
        },
        500,
        corsHeaders
      );
    }
  },
};

function buildCorsHeaders(request, env) {
  const requestOrigin = request.headers.get('Origin') || '';
  const allowedRaw = (env.ALLOWED_ORIGINS || '*').trim();
  let allowOrigin = '*';

  if (allowedRaw !== '*') {
    const allowedList = allowedRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (requestOrigin && allowedList.includes(requestOrigin)) {
      allowOrigin = requestOrigin;
    } else if (allowedList.length > 0) {
      allowOrigin = allowedList[0];
    }
  } else if (requestOrigin) {
    allowOrigin = requestOrigin;
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Key',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(data, status, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

async function verifyAdminKey(request, env) {
  const configured = (env.ADMIN_KEY || '').trim();
  const provided = (request.headers.get('X-Admin-Key') || '').trim();
  if (!configured || !provided) return false;

  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(configured)),
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

function sanitizeText(value, maxLen = 240) {
  if (value === null || value === undefined) return null;
  const str = String(value).trim();
  if (!str) return null;
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

function toFiniteNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function toIntFlag(value) {
  if (value === true || value === 1 || value === '1') return 1;
  if (value === false || value === 0 || value === '0') return 0;
  return null;
}

async function handlePostEvents(request, env, corsHeaders) {
  let body;
  try {
    const rawText = await request.text();
    body = JSON.parse(rawText);
  } catch {
    return jsonResponse({ error: 'JSON inválido no corpo da requisição.' }, 400, corsHeaders);
  }

  const incoming = Array.isArray(body?.events) ? body.events : [body];
  if (incoming.length === 0 || incoming.length > 100) {
    return jsonResponse({ error: 'Envie entre 1 e 100 eventos por requisição.' }, 400, corsHeaders);
  }

  const origin = sanitizeText(request.headers.get('Origin') || '', 200) || '';
  const userAgent = sanitizeText(request.headers.get('User-Agent') || '', 240) || '';
  const isLocalOrigin = /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(origin);

  const statements = [];
  let accepted = 0;

  for (const raw of incoming) {
    if (!raw || typeof raw !== 'object') continue;

    const sessionId = sanitizeText(raw.sessionId || raw.session_id, 80);
    const tipoEvento = sanitizeText(raw.tipoEvento || raw.tipo_evento, 40);
    const etapa = sanitizeText(raw.etapa, 40) || 'reuniao_chefe';

    if (!sessionId || !tipoEvento || !VALID_EVENT_TYPES.has(tipoEvento)) {
      continue;
    }

    const safeEtapa = VALID_STAGES.has(etapa) ? etapa : 'reuniao_chefe';
    const eventId =
      sanitizeText(raw.eventId || raw.event_id, 90) ||
      `${sessionId}_${tipoEvento}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const timestamp = sanitizeText(raw.timestamp, 40) || new Date().toISOString();
    const fase = sanitizeText(raw.fase, 50) || 'fase_1_petshop';
    const appVersion = sanitizeText(raw.appVersion, 24) || '1.0.0';
    const sucesso = toIntFlag(raw.sucesso);
    const tentativaNum = toFiniteNumber(raw.tentativaNum ?? raw.tentativa_num);
    const rawCat = sanitizeText(raw.categoriaErro || raw.categoria_erro, 40);
    const categoriaErro =
      rawCat && VALID_ERROR_CATEGORIES.has(rawCat) ? rawCat : rawCat ? 'outro' : null;
    const descricaoErro = sanitizeText(raw.descricaoErro || raw.descricao_erro, 280);
    const dicaNivel = toFiniteNumber(raw.dicaNivel ?? raw.dica_nivel);
    const stageDurationMs = toFiniteNumber(raw.stageDurationMs ?? raw.stage_duration_ms);
    const sessionDurationMs = toFiniteNumber(raw.sessionDurationMs ?? raw.session_duration_ms) || 0;
    const validationMs = toFiniteNumber(raw.validationMs ?? raw.validation_ms);
    const highContrast = toIntFlag(
      raw.accessibilityHighContrast ?? raw.accessibility?.highContrast
    );
    const largeFont = toIntFlag(raw.accessibilityLargeFont ?? raw.accessibility?.largeFont);
    const isTest = raw.isTest === true || raw.is_test === 1 || isLocalOrigin ? 1 : 0;
    const metadataJson = raw.metadata ? sanitizeText(JSON.stringify(raw.metadata), 1200) : null;

    const completedFlag = tipoEvento === 'phase_completed' ? 1 : 0;
    const completedAt = tipoEvento === 'phase_completed' ? timestamp : null;
    const hintDelta = tipoEvento === 'hint_opened' ? 1 : 0;
    const errorDelta = tipoEvento === 'attempt_error' ? 1 : 0;
    const successDelta = tipoEvento === 'attempt_success' ? 1 : 0;

    // 1. Upsert da sessão
    statements.push(
      env.DB.prepare(
        `INSERT INTO sessions (
          session_id, fase, app_version, started_at, last_seen_at,
          completed, completed_at, total_duration_ms,
          hints_opened, total_errors, total_successes,
          used_high_contrast, used_large_font, is_test, user_agent, origin
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(session_id) DO UPDATE SET
          last_seen_at = CASE WHEN excluded.last_seen_at > sessions.last_seen_at THEN excluded.last_seen_at ELSE sessions.last_seen_at END,
          completed = MAX(sessions.completed, excluded.completed),
          completed_at = COALESCE(sessions.completed_at, excluded.completed_at),
          total_duration_ms = MAX(sessions.total_duration_ms, excluded.total_duration_ms),
          used_high_contrast = MAX(sessions.used_high_contrast, excluded.used_high_contrast),
          used_large_font = MAX(sessions.used_large_font, excluded.used_large_font),
          is_test = MAX(sessions.is_test, excluded.is_test)`
      ).bind(
        sessionId,
        fase,
        appVersion,
        timestamp,
        timestamp,
        completedFlag,
        completedAt,
        Math.max(0, Math.round(sessionDurationMs)),
        hintDelta,
        errorDelta,
        successDelta,
        highContrast === 1 ? 1 : 0,
        largeFont === 1 ? 1 : 0,
        isTest,
        userAgent,
        origin
      )
    );

    // 2. Inserção idempotente do evento (evita duplicatas em retries)
    statements.push(
      env.DB.prepare(
        `INSERT OR IGNORE INTO events (
          event_id, session_id, timestamp, fase, etapa, tipo_evento,
          sucesso, tentativa_num, categoria_erro, descricao_erro, dica_nivel,
          stage_duration_ms, session_duration_ms, validation_ms,
          accessibility_high_contrast, accessibility_large_font, is_test, metadata_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        eventId,
        sessionId,
        timestamp,
        fase,
        safeEtapa,
        tipoEvento,
        sucesso,
        tentativaNum !== null ? Math.round(tentativaNum) : null,
        categoriaErro,
        descricaoErro,
        dicaNivel !== null ? Math.round(dicaNivel) : null,
        stageDurationMs !== null ? Math.max(0, Math.round(stageDurationMs)) : null,
        Math.max(0, Math.round(sessionDurationMs)),
        validationMs !== null ? Number(validationMs.toFixed(2)) : null,
        highContrast,
        largeFont,
        isTest,
        metadataJson
      )
    );

    accepted += 1;
  }

  if (accepted === 0) {
    return jsonResponse({ error: 'Nenhum evento válido encontrado no payload.' }, 400, corsHeaders);
  }

  await env.DB.batch(statements);

  // Recalcula contadores agregados das sessões tocadas para manter consistência exata mesmo com retries
  const touchedSessionIds = [
    ...new Set(
      incoming.map((e) => sanitizeText(e?.sessionId || e?.session_id, 80)).filter(Boolean)
    ),
  ];
  if (touchedSessionIds.length > 0) {
    const recalcStatements = touchedSessionIds.map((sid) =>
      env.DB.prepare(
        `UPDATE sessions SET
          hints_opened = (SELECT COUNT(*) FROM events WHERE session_id = ? AND tipo_evento = 'hint_opened'),
          total_errors = (SELECT COUNT(*) FROM events WHERE session_id = ? AND tipo_evento = 'attempt_error'),
          total_successes = (SELECT COUNT(*) FROM events WHERE session_id = ? AND tipo_evento = 'attempt_success')
        WHERE session_id = ?`
      ).bind(sid, sid, sid, sid)
    );
    await env.DB.batch(recalcStatements);
  }

  return jsonResponse({ ok: true, accepted }, 201, corsHeaders);
}

async function queryMetricsAndRecords(searchParams, env) {
  const fase = sanitizeText(searchParams.get('fase'), 50);
  const etapa = sanitizeText(searchParams.get('etapa'), 40);
  const tipoEvento = sanitizeText(searchParams.get('tipoEvento'), 40);
  const categoriaErro = sanitizeText(searchParams.get('categoriaErro'), 40);
  const sessionId = sanitizeText(searchParams.get('sessionId'), 80);
  const from = sanitizeText(searchParams.get('from'), 40);
  const to = sanitizeText(searchParams.get('to'), 40);
  const limitRaw = Number(searchParams.get('limit') || 500);
  const limit = Number.isFinite(limitRaw)
    ? Math.min(Math.max(10, Math.round(limitRaw)), 2000)
    : 500;

  const whereClauses = [];
  const binds = [];

  if (fase) {
    whereClauses.push('fase = ?');
    binds.push(fase);
  }
  if (etapa) {
    whereClauses.push('etapa = ?');
    binds.push(etapa);
  }
  if (tipoEvento) {
    whereClauses.push('tipo_evento = ?');
    binds.push(tipoEvento);
  }
  if (categoriaErro) {
    whereClauses.push('categoria_erro = ?');
    binds.push(categoriaErro);
  }
  if (sessionId) {
    whereClauses.push('session_id LIKE ?');
    binds.push(`%${sessionId}%`);
  }
  if (from) {
    whereClauses.push('timestamp >= ?');
    binds.push(from);
  }
  if (to) {
    whereClauses.push('timestamp <= ?');
    binds.push(to);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const [sessionsRes, allEventsRes, filteredEventsRes] = await Promise.all([
    env.DB.prepare('SELECT * FROM sessions ORDER BY started_at DESC LIMIT 500').all(),
    env.DB.prepare('SELECT * FROM events ORDER BY timestamp DESC LIMIT 4000').all(),
    env.DB.prepare(`SELECT * FROM events ${whereSql} ORDER BY timestamp DESC LIMIT ?`)
      .bind(...binds, limit)
      .all(),
  ]);

  const sessions = (sessionsRes.results || []).map(normalizeSessionRow);
  const allEvents = (allEventsRes.results || []).map(normalizeEventRow);
  const events = (filteredEventsRes.results || []).map(normalizeEventRow);
  const kpis = computeKpis(sessions, allEvents);

  return {
    generatedAt: new Date().toISOString(),
    source: 'cloudflare_d1',
    kpis,
    sessions,
    events,
  };
}

function normalizeSessionRow(row) {
  return {
    sessionId: row.session_id,
    fase: row.fase,
    appVersion: row.app_version,
    startedAt: row.started_at,
    lastSeenAt: row.last_seen_at,
    completed: Boolean(row.completed),
    completedAt: row.completed_at,
    totalDurationMs: Number(row.total_duration_ms || 0),
    hintsOpened: Number(row.hints_opened || 0),
    totalErrors: Number(row.total_errors || 0),
    totalSuccesses: Number(row.total_successes || 0),
    usedHighContrast: Boolean(row.used_high_contrast),
    usedLargeFont: Boolean(row.used_large_font),
    isTest: Boolean(row.is_test),
    origin: row.origin || '',
    source: 'cloudflare_d1',
  };
}

function normalizeEventRow(row) {
  let metadata = null;
  if (row.metadata_json) {
    try {
      metadata = JSON.parse(row.metadata_json);
    } catch {
      metadata = null;
    }
  }
  return {
    eventId: row.event_id,
    sessionId: row.session_id,
    timestamp: row.timestamp,
    fase: row.fase,
    etapa: row.etapa,
    tipoEvento: row.tipo_evento,
    sucesso: row.sucesso === null || row.sucesso === undefined ? null : Boolean(row.sucesso),
    tentativaNum:
      row.tentativa_num !== null && row.tentativa_num !== undefined
        ? Number(row.tentativa_num)
        : null,
    categoriaErro: row.categoria_erro || null,
    descricaoErro: row.descricao_erro || null,
    dicaNivel:
      row.dica_nivel !== null && row.dica_nivel !== undefined ? Number(row.dica_nivel) : null,
    stageDurationMs:
      row.stage_duration_ms !== null && row.stage_duration_ms !== undefined
        ? Number(row.stage_duration_ms)
        : null,
    sessionDurationMs:
      row.session_duration_ms !== null && row.session_duration_ms !== undefined
        ? Number(row.session_duration_ms)
        : null,
    validationMs:
      row.validation_ms !== null && row.validation_ms !== undefined
        ? Number(row.validation_ms)
        : null,
    accessibilityHighContrast: row.accessibility_high_contrast === 1,
    accessibilityLargeFont: row.accessibility_large_font === 1,
    isTest: Boolean(row.is_test),
    metadata,
    source: 'cloudflare_d1',
  };
}

function computeKpis(sessions, events) {
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((s) => s.completed).length;
  const phaseCompletionRate =
    totalSessions > 0 ? Number(((completedSessions / totalSessions) * 100).toFixed(1)) : 0;

  const durations = sessions.map((s) => s.totalDurationMs).filter((d) => d > 0);
  const avgSessionDurationMs =
    durations.length > 0 ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;

  const totalHints = events.filter((e) => e.tipoEvento === 'hint_opened').length;
  const avgHintsPerSession =
    totalSessions > 0 ? Number((totalHints / totalSessions).toFixed(2)) : 0;

  const validationTimes = events
    .map((e) => e.validationMs)
    .filter((v) => typeof v === 'number' && Number.isFinite(v));
  const avgValidationMs =
    validationTimes.length > 0
      ? Number((validationTimes.reduce((a, b) => a + b, 0) / validationTimes.length).toFixed(2))
      : 0;

  const sessionsWithHighContrast = sessions.filter((s) => s.usedHighContrast).length;
  const sessionsWithLargeFont = sessions.filter((s) => s.usedLargeFont).length;
  const sessionsWithAnyAccessibility = sessions.filter(
    (s) => s.usedHighContrast || s.usedLargeFont
  ).length;

  const errorDistribution = {
    heranca_especializacao: 0,
    encapsulamento_visibilidade: 0,
    refatoracao_duplicacao: 0,
    outro: 0,
  };
  for (const ev of events) {
    if (ev.tipoEvento === 'attempt_error') {
      const cat =
        ev.categoriaErro && errorDistribution[ev.categoriaErro] !== undefined
          ? ev.categoriaErro
          : 'outro';
      errorDistribution[cat] += 1;
    }
  }

  const phaseMetrics = PHASE_LIST.map((phase) => {
    const pEvents = events.filter((e) => e.fase === phase.id);
    const activeSet = new Set(pEvents.map((e) => e.sessionId));
    const doneSet = new Set(
      pEvents.filter((e) => e.tipoEvento === 'phase_completed').map((e) => e.sessionId)
    );
    return {
      fase: phase.id,
      title: phase.title,
      activeSessions: activeSet.size,
      completedSessions: doneSet.size,
      completionRate:
        activeSet.size > 0 ? Number(((doneSet.size / activeSet.size) * 100).toFixed(1)) : 0,
      errorsCount: pEvents.filter((e) => e.tipoEvento === 'attempt_error').length,
      hintsCount: pEvents.filter((e) => e.tipoEvento === 'hint_opened').length,
    };
  });

  const stageMetrics = STAGE_ORDER.map((stageId) => {
    const stageEvents = events.filter((e) => e.etapa === stageId);
    const completionType = stageId === 'reuniao_chefe' ? 'meeting_completed' : 'attempt_success';
    const completedSet = new Set(
      stageEvents
        .filter((e) => e.tipoEvento === completionType)
        .map((e) => `${e.sessionId}:${e.fase}`)
    );
    const attemptsToSuccess = stageEvents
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
    const errorsCount = stageEvents.filter((e) => e.tipoEvento === 'attempt_error').length;
    const hintsCount = stageEvents.filter((e) => e.tipoEvento === 'hint_opened').length;

    return {
      etapa: stageId,
      label: STAGE_LABELS[stageId] || stageId,
      completedSessions: completedSet.size,
      completionRate:
        totalSessions > 0
          ? Number(((Math.min(completedSet.size, totalSessions) / totalSessions) * 100).toFixed(1))
          : 0,
      avgAttemptsToSuccess:
        attemptsToSuccess.length > 0
          ? Number(
              (attemptsToSuccess.reduce((a, b) => a + b, 0) / attemptsToSuccess.length).toFixed(2)
            )
          : 0,
      avgDurationMs:
        stageDurations.length > 0
          ? Math.round(stageDurations.reduce((a, b) => a + b, 0) / stageDurations.length)
          : 0,
      errorsCount,
      hintsCount,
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
      highContrastSessions: sessionsWithHighContrast,
      largeFontSessions: sessionsWithLargeFont,
      anyAccessibilitySessions: sessionsWithAnyAccessibility,
      usageRate:
        totalSessions > 0
          ? Number(((sessionsWithAnyAccessibility / totalSessions) * 100).toFixed(1))
          : 0,
    },
    errorDistribution,
    phaseMetrics,
    stageMetrics,
  };
}

async function handleExport(searchParams, env, corsHeaders) {
  const format = (searchParams.get('format') || 'json').toLowerCase();
  const data = await queryMetricsAndRecords(searchParams, env);
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

  if (format === 'txt') {
    const text = buildTxtReport(data);
    return new Response(text, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Disposition': `attachment; filename="bytecraft-relatorio-${stamp}.txt"`,
        ...corsHeaders,
      },
    });
  }

  if (format === 'csv') {
    const csv = buildCsvReport(data.events);
    return new Response(`\uFEFF${csv}`, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="bytecraft-eventos-${stamp}.csv"`,
        ...corsHeaders,
      },
    });
  }

  return new Response(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="bytecraft-backup-${stamp}.json"`,
      ...corsHeaders,
    },
  });
}

function formatDuration(ms) {
  if (!ms || ms <= 0) return '0s';
  const totalSec = Math.round(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return min > 0 ? `${min}min ${sec}s` : `${sec}s`;
}

function buildTxtReport(data) {
  const k = data.kpis;
  const lines = [
    '====================================================================',
    'BYTECRAFT SOLUTIONS — RELATÓRIO DE MÉTRICAS (ATIVIDADE EXTENSIONISTA III)',
    '====================================================================',
    `Gerado em: ${data.generatedAt}`,
    `Origem dos dados: Cloudflare D1`,
    '',
    '1. RESUMO EXECUTIVO',
    `   - Total de sessões registradas: ${k.totalSessions}`,
    `   - Sessões que concluíram ao menos 1 fase: ${k.completedSessions} (${k.phaseCompletionRate}%)`,
    `   - Total de eventos coletados: ${k.totalEvents}`,
    `   - Tempo médio de sessão: ${formatDuration(k.avgSessionDurationMs)}`,
    `   - Total de dicas abertas: ${k.totalHints} (média ${k.avgHintsPerSession}/sessão)`,
    `   - Tempo médio de resposta da validação: ${k.avgValidationMs} ms`,
    `   - Uso de acessibilidade: ${k.accessibility.anyAccessibilitySessions} sessões (${k.accessibility.usageRate}%)`,
    `     * Alto contraste: ${k.accessibility.highContrastSessions} sessões`,
    `     * Aumento de fonte: ${k.accessibility.largeFontSessions} sessões`,
    '',
    '2. DESEMPENHO POR FASE',
  ];

  for (const ph of k.phaseMetrics || []) {
    lines.push(
      `   - ${ph.title}: conclusão ${ph.completionRate}% (${ph.completedSessions}/${ph.activeSessions} sessões) | erros: ${ph.errorsCount} | dicas: ${ph.hintsCount}`
    );
  }

  lines.push('', '3. DESEMPENHO POR ETAPA (CONSOLIDADO)');
  for (const st of k.stageMetrics) {
    lines.push(
      `   - ${st.label}: conclusão ${st.completionRate}% (${st.completedSessions} conclusões) | ` +
        `média tentativas até acerto: ${st.avgAttemptsToSuccess} | erros: ${st.errorsCount} | ` +
        `dicas: ${st.hintsCount} | tempo médio: ${formatDuration(st.avgDurationMs)}`
    );
  }

  lines.push('', '4. ERROS PEDAGÓGICOS POR CATEGORIA');
  for (const [cat, count] of Object.entries(k.errorDistribution)) {
    lines.push(`   - ${ERROR_CATEGORY_LABELS[cat] || cat}: ${count}`);
  }

  lines.push('', '====================================================================');
  return lines.join('\n');
}

function escapeCsvCell(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCsvReport(events) {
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
  ];
  const rows = [headers.join(',')];
  for (const ev of events) {
    rows.push(headers.map((h) => escapeCsvCell(ev[h])).join(','));
  }
  return rows.join('\n');
}

async function handleDeleteData(searchParams, env, corsHeaders) {
  const scope = (searchParams.get('scope') || 'test').toLowerCase();

  if (scope === 'all') {
    const [evRes, sesRes] = await env.DB.batch([
      env.DB.prepare('DELETE FROM events'),
      env.DB.prepare('DELETE FROM sessions'),
    ]);
    return jsonResponse(
      {
        ok: true,
        scope: 'all',
        deletedEvents: evRes.meta?.changes || 0,
        deletedSessions: sesRes.meta?.changes || 0,
      },
      200,
      corsHeaders
    );
  }

  // Padrão seguro: limpa registros marcados como teste ou originados de localhost
  const [evRes, sesRes] = await env.DB.batch([
    env.DB.prepare(
      `DELETE FROM events WHERE is_test = 1 OR session_id IN (
        SELECT session_id FROM sessions WHERE is_test = 1 OR origin LIKE '%localhost%' OR origin LIKE '%127.0.0.1%'
      )`
    ),
    env.DB.prepare(
      `DELETE FROM sessions WHERE is_test = 1 OR origin LIKE '%localhost%' OR origin LIKE '%127.0.0.1%'`
    ),
  ]);

  return jsonResponse(
    {
      ok: true,
      scope: 'test',
      deletedEvents: evRes.meta?.changes || 0,
      deletedSessions: sesRes.meta?.changes || 0,
    },
    200,
    corsHeaders
  );
}
