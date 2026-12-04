import { describe, it, expect, beforeEach } from 'vitest';
import {
  APP_CONFIG,
  getPhaseMeta,
  getWorkerBaseUrl,
  setWorkerBaseUrlOverride,
} from '../js/config.js';

describe('config.js — Configurações globais e URL do Worker', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('expõe metadados completos das 3 fases e 5 etapas', () => {
    expect(APP_CONFIG.phases).toHaveLength(3);
    expect(APP_CONFIG.stages).toHaveLength(5);
    expect(APP_CONFIG.phases.map((p) => p.id)).toEqual([
      'fase_1_petshop',
      'fase_2_pagamentos',
      'fase_3_clinica',
    ]);
  });

  it('retorna os metadados da fase solicitada ou fallback para Fase 1', () => {
    expect(getPhaseMeta('fase_2_pagamentos').client).toBe('TechNova E-commerce');
    expect(getPhaseMeta('fase_3_clinica').number).toBe(3);
    expect(getPhaseMeta('fase_inexistente').id).toBe('fase_1_petshop');
  });

  it('retorna a URL padrão do Worker sem barra final', () => {
    const base = getWorkerBaseUrl();
    expect(base).toMatch(/^https:\/\//);
    expect(base.endsWith('/')).toBe(false);
  });

  it('permite sobrescrever e limpar a URL do Worker com normalização de barra final', () => {
    setWorkerBaseUrlOverride('  https://custom-worker.example.com///  ');
    expect(getWorkerBaseUrl()).toBe('https://custom-worker.example.com');

    setWorkerBaseUrlOverride('');
    expect(getWorkerBaseUrl()).toBe(APP_CONFIG.workerBaseUrl.replace(/\/+$/, ''));
  });
});
