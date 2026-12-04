/**
 * ByteCraft Solutions — Configurações globais do front-end
 */

export const APP_CONFIG = {
  appName: 'ByteCraft Solutions',
  appVersion: '2.0.0',
  currentPhaseId: 'fase_1_petshop',
  currentPhaseTitle: 'Fase 1: O caos no PetShop',

  phases: [
    {
      id: 'fase_1_petshop',
      number: 1,
      shortTitle: 'Fase 1: PetShop',
      title: 'Fase 1: O caos no PetShop',
      client: 'PetShop Patinhas Felizes',
      themeColor: '#1d5fa7',
      focus: 'Classes, Herança, Atributos/Métodos, Encapsulamento e Refatoração',
    },
    {
      id: 'fase_2_pagamentos',
      number: 2,
      shortTitle: 'Fase 2: Pagamentos',
      title: 'Fase 2: O Labirinto dos Pagamentos',
      client: 'TechNova E-commerce',
      themeColor: '#0f766e',
      focus: 'Abstração, Interfaces/Contratos, Polimorfismo Real e Composição',
    },
    {
      id: 'fase_3_clinica',
      number: 3,
      shortTitle: 'Fase 3: Clínica Vida+',
      title: 'Fase 3: A Crise na Clínica Vida+',
      client: 'Clínica Médica Vida+',
      themeColor: '#b45309',
      focus: 'Coesão, Baixo Acoplamento, LGPD e Princípios SOLID (SRP, OCP, DIP)',
    },
  ],

  // URL base do Cloudflare Worker (sem barra final).
  // Pode ser sobrescrita temporariamente no Painel Admin para testes.
  workerBaseUrl: 'https://bytecraft-telemetry.maryh-abad.workers.dev',

  endpoints: {
    events: '/api/events',
    metrics: '/api/metrics',
    export: '/api/export',
    adminData: '/api/admin/data',
    health: '/api/health',
  },

  telemetry: {
    storageQueueKey: 'bytecraft_telemetry_queue_v1',
    storageEventsKey: 'bytecraft_local_events_v1',
    storageSessionsKey: 'bytecraft_local_sessions_v1',
    storageWorkerOverrideKey: 'bytecraft_worker_url_override_v1',
    storageAccessibilityKey: 'bytecraft_accessibility_v1',
    storageProgressKey: 'bytecraft_phases_progress_v2',
    flushIntervalMs: 12000,
    maxBatchSize: 25,
    maxLocalEvents: 2500,
    requestTimeoutMs: 7000,
  },

  stages: [
    { id: 'reuniao_chefe', label: 'Reunião com o Chefe', shortLabel: 'Reunião', order: 0 },
    {
      id: 'heranca_classes',
      label: '1. Modelagem & Hierarquia',
      shortLabel: 'Modelagem',
      order: 1,
    },
    { id: 'atributos_metodos', label: '2. Atributos e Métodos', shortLabel: 'Atributos', order: 2 },
    { id: 'encapsulamento', label: '3. Encapsulamento', shortLabel: 'Encapsulamento', order: 3 },
    { id: 'refatoracao', label: '4. Refatoração POO', shortLabel: 'Refatoração', order: 4 },
  ],

  errorCategories: {
    heranca_especializacao: 'Herança, Abstração e Especialização',
    encapsulamento_visibilidade: 'Encapsulamento e Visibilidade',
    refatoracao_duplicacao: 'Refatoração, Acoplamento e Duplicação',
    outro: 'Outro Conceito',
  },

  eventLabels: {
    session_start: 'Início da Sessão',
    meeting_completed: 'Reunião Concluída',
    hint_opened: 'Dica Aberta',
    attempt_error: 'Erro Pedagógico',
    attempt_success: 'Acerto na Etapa',
    validation_result: 'Resultado de Validação',
    phase_completed: 'Fase Concluída',
    accessibility_toggled: 'Acessibilidade Alterada',
  },
};

export function getPhaseMeta(phaseId) {
  return APP_CONFIG.phases.find((p) => p.id === phaseId) || APP_CONFIG.phases[0];
}

/**
 * Retorna a URL ativa do Worker considerando eventual override salvo no Painel Admin.
 */
export function getWorkerBaseUrl() {
  try {
    const override = localStorage.getItem(APP_CONFIG.telemetry.storageWorkerOverrideKey);
    if (override && override.trim()) {
      return override.trim().replace(/\/+$/, '');
    }
  } catch {
    // Ignora erro caso storage esteja indisponível
  }
  return (APP_CONFIG.workerBaseUrl || '').trim().replace(/\/+$/, '');
}

/**
 * Salva ou limpa uma URL customizada do Worker (usado no Painel Admin).
 */
export function setWorkerBaseUrlOverride(url) {
  try {
    const cleaned = (url || '').trim().replace(/\/+$/, '');
    if (cleaned) {
      localStorage.setItem(APP_CONFIG.telemetry.storageWorkerOverrideKey, cleaned);
    } else {
      localStorage.removeItem(APP_CONFIG.telemetry.storageWorkerOverrideKey);
    }
  } catch {
    // Ignora falha de escrita
  }
}
