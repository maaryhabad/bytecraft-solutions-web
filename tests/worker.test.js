// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/src/index.js';

const SCHEMA_SQL = readFileSync(resolve(process.cwd(), 'worker/schema.sql'), 'utf-8');

/**
 * Adaptador leve de Cloudflare D1 sobre SQLite real em memória (node:sqlite),
 * executando o worker/schema.sql verdadeiro para testes de integração fiéis.
 */
function createInMemoryD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(SCHEMA_SQL);

  class D1PreparedStatementMock {
    constructor(sql, params = []) {
      this.sql = sql;
      this.params = params;
    }

    bind(...params) {
      return new D1PreparedStatementMock(this.sql, params);
    }

    async first() {
      const stmt = db.prepare(this.sql);
      return stmt.get(...this.params) ?? null;
    }

    async all() {
      const stmt = db.prepare(this.sql);
      const trimmed = this.sql.trim().toUpperCase();
      if (trimmed.startsWith('SELECT')) {
        return { results: stmt.all(...this.params), success: true };
      }
      const info = stmt.run(...this.params);
      return { results: [], success: true, meta: { changes: Number(info.changes || 0) } };
    }

    runSync() {
      const stmt = db.prepare(this.sql);
      const trimmed = this.sql.trim().toUpperCase();
      if (trimmed.startsWith('SELECT')) {
        return { results: stmt.all(...this.params), success: true };
      }
      const info = stmt.run(...this.params);
      return { results: [], success: true, meta: { changes: Number(info.changes || 0) } };
    }
  }

  return {
    prepare(sql) {
      return new D1PreparedStatementMock(sql);
    },
    async batch(statements) {
      return statements.map((s) => s.runSync());
    },
    close() {
      db.close();
    },
  };
}

function makeEnv(overrides = {}) {
  return {
    DB: createInMemoryD1(),
    ALLOWED_ORIGINS: 'https://maaryhabad.github.io,http://localhost:8080',
    ADMIN_KEY: 'test-admin-secret-key',
    ...overrides,
  };
}

describe('Cloudflare Worker + D1 (worker/src/index.js) — Testes de integração com schema.sql real', () => {
  let env;

  beforeEach(() => {
    env = makeEnv();
  });

  it('responde OPTIONS com headers CORS apropriados para origem permitida', async () => {
    const req = new Request('https://worker.test/api/events', {
      method: 'OPTIONS',
      headers: { Origin: 'https://maaryhabad.github.io' },
    });
    const res = await worker.fetch(req, env);
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://maaryhabad.github.io');
    expect(res.headers.get('Access-Control-Allow-Headers')).toContain('X-Admin-Key');
  });

  it('verifica saúde do Worker e conexão D1 em GET /api/health', async () => {
    const res = await worker.fetch(new Request('https://worker.test/api/health'), env);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
    expect(body.database).toBe('connected');
  });

  it('retorna 404 para rota desconhecida', async () => {
    const res = await worker.fetch(new Request('https://worker.test/api/inexistente'), env);
    expect(res.status).toBe(404);
  });

  it('bloqueia rotas administrativas com 503 se ADMIN_KEY não estiver configurada e 401 se chave for inválida', async () => {
    const envNoKey = makeEnv({ ADMIN_KEY: '' });
    const res503 = await worker.fetch(new Request('https://worker.test/api/metrics'), envNoKey);
    expect(res503.status).toBe(503);

    const res401Missing = await worker.fetch(new Request('https://worker.test/api/metrics'), env);
    expect(res401Missing.status).toBe(401);

    const res401Wrong = await worker.fetch(
      new Request('https://worker.test/api/metrics', {
        headers: { 'X-Admin-Key': 'chave-errada' },
      }),
      env
    );
    expect(res401Wrong.status).toBe(401);
  });

  it('valida payload inválido e garante idempotência de retries em POST /api/events', async () => {
    const badJson = await worker.fetch(
      new Request('https://worker.test/api/events', { method: 'POST', body: '{invalido' }),
      env
    );
    expect(badJson.status).toBe(400);

    const emptyBatch = await worker.fetch(
      new Request('https://worker.test/api/events', {
        method: 'POST',
        body: JSON.stringify({ events: [] }),
      }),
      env
    );
    expect(emptyBatch.status).toBe(400);

    const payload = {
      events: [
        {
          eventId: 'evt_001',
          sessionId: 'ses_prod_1',
          timestamp: '2026-12-04T10:00:00.000Z',
          fase: 'fase_1_petshop',
          etapa: 'heranca_classes',
          tipoEvento: 'attempt_error',
          sucesso: false,
          tentativaNum: 1,
          categoriaErro: 'heranca_especializacao',
          descricaoErro: 'Veterinario como subclasse',
          validationMs: 1.2,
          sessionDurationMs: 25000,
          isTest: false,
        },
        {
          eventId: 'evt_002',
          sessionId: 'ses_prod_1',
          timestamp: '2026-12-04T10:01:00.000Z',
          fase: 'fase_1_petshop',
          etapa: 'refatoracao',
          tipoEvento: 'phase_completed',
          sucesso: true,
          sessionDurationMs: 85000,
          accessibilityHighContrast: true,
          isTest: false,
        },
      ],
    };

    // Envia 2 vezes (simula retry de rede) e garante idempotência exata
    for (let i = 0; i < 2; i += 1) {
      const res = await worker.fetch(
        new Request('https://worker.test/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: 'https://maaryhabad.github.io' },
          body: JSON.stringify(payload),
        }),
        env
      );
      expect(res.status).toBe(201);
    }

    const metricsRes = await worker.fetch(
      new Request('https://worker.test/api/metrics?fase=fase_1_petshop', {
        headers: { 'X-Admin-Key': env.ADMIN_KEY },
      }),
      env
    );
    expect(metricsRes.status).toBe(200);
    const metrics = await metricsRes.json();
    expect(metrics.sessions).toHaveLength(1);
    expect(metrics.events).toHaveLength(2);
    expect(metrics.sessions[0].totalErrors).toBe(1);
    expect(metrics.sessions[0].completed).toBe(true);
    expect(metrics.sessions[0].usedHighContrast).toBe(true);
    expect(metrics.kpis.phaseCompletionRate).toBe(100);
  });

  it('exporta relatórios em TXT, CSV (com BOM) e JSON via GET /api/export', async () => {
    await worker.fetch(
      new Request('https://worker.test/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://maaryhabad.github.io' },
        body: JSON.stringify({
          eventId: 'evt_exp_1',
          sessionId: 'ses_exp_1',
          fase: 'fase_2_pagamentos',
          etapa: 'encapsulamento',
          tipoEvento: 'hint_opened',
          dicaNivel: 1,
          isTest: false,
        }),
      }),
      env
    );

    const txtRes = await worker.fetch(
      new Request('https://worker.test/api/export?format=txt', {
        headers: { 'X-Admin-Key': env.ADMIN_KEY },
      }),
      env
    );
    expect(txtRes.status).toBe(200);
    expect(txtRes.headers.get('Content-Type')).toContain('text/plain');
    expect(await txtRes.text()).toContain('BYTECRAFT SOLUTIONS — RELATÓRIO DE MÉTRICAS');

    const csvRes = await worker.fetch(
      new Request('https://worker.test/api/export?format=csv', {
        headers: { 'X-Admin-Key': env.ADMIN_KEY },
      }),
      env
    );
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers.get('Content-Type')).toContain('text/csv');
    const csvBytes = new Uint8Array(await csvRes.arrayBuffer());
    expect(Array.from(csvBytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    const csvText = new TextDecoder('utf-8').decode(csvBytes);
    expect(csvText).toContain('evt_exp_1');

    const jsonRes = await worker.fetch(
      new Request('https://worker.test/api/export?format=json', {
        headers: { 'X-Admin-Key': env.ADMIN_KEY },
      }),
      env
    );
    expect(jsonRes.status).toBe(200);
    const jsonData = await jsonRes.json();
    expect(jsonData.kpis.totalHints).toBe(1);
  });

  it('limpa apenas dados de teste em DELETE /api/admin/data?scope=test e tudo em scope=all', async () => {
    // 1 sessão de produção + 1 sessão de teste (localhost)
    await worker.fetch(
      new Request('https://worker.test/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://maaryhabad.github.io' },
        body: JSON.stringify({
          eventId: 'evt_prod',
          sessionId: 'ses_prod',
          etapa: 'reuniao_chefe',
          tipoEvento: 'session_start',
          isTest: false,
        }),
      }),
      env
    );

    await worker.fetch(
      new Request('https://worker.test/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:8080' },
        body: JSON.stringify({
          eventId: 'evt_local',
          sessionId: 'ses_local',
          etapa: 'reuniao_chefe',
          tipoEvento: 'session_start',
        }),
      }),
      env
    );

    const delTest = await worker.fetch(
      new Request('https://worker.test/api/admin/data?scope=test', {
        method: 'DELETE',
        headers: { 'X-Admin-Key': env.ADMIN_KEY },
      }),
      env
    );
    expect(delTest.status).toBe(200);
    const delTestJson = await delTest.json();
    expect(delTestJson.deletedSessions).toBe(1);

    const afterTestClean = await worker.fetch(
      new Request('https://worker.test/api/metrics', {
        headers: { 'X-Admin-Key': env.ADMIN_KEY },
      }),
      env
    );
    const remaining = await afterTestClean.json();
    expect(remaining.sessions).toHaveLength(1);
    expect(remaining.sessions[0].sessionId).toBe('ses_prod');

    // scope=all limpa inclusive produção
    const delAll = await worker.fetch(
      new Request('https://worker.test/api/admin/data?scope=all', {
        method: 'DELETE',
        headers: { 'X-Admin-Key': env.ADMIN_KEY },
      }),
      env
    );
    expect(delAll.status).toBe(200);
    const afterAll = await worker.fetch(
      new Request('https://worker.test/api/metrics', {
        headers: { 'X-Admin-Key': env.ADMIN_KEY },
      }),
      env
    );
    expect((await afterAll.json()).sessions).toHaveLength(0);
  });
});
