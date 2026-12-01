/**
 * ByteCraft Solutions — Configurações globais do front-end
 *
 * IMPORTANTE PARA DEPLOY:
 * Após publicar o Cloudflare Worker (`npx wrangler deploy`), substitua
 * `workerBaseUrl` abaixo pela URL gerada pelo Cloudflare (ex.:
 * "https://bytecraft-telemetry.<seu-subdominio>.workers.dev").
 * Enquanto estiver vazio ou indisponível, o jogo continua funcionando
 * normalmente usando fallback automático em localStorage.
 */

export const APP_CONFIG = {
  appName: 'ByteCraft Solutions',
  appVersion: '1.0.0',
  currentPhaseId: 'fase_1_petshop',
  currentPhaseTitle: 'Fase 1: O caos no PetShop',

  // URL base do Cloudflare Worker (sem barra final).
  // Exemplo: 'https://bytecraft-telemetry.seuusuario.workers.dev'
  // Pode ser sobrescrita temporariamente no Painel Admin para testes.
  workerBaseUrl: '',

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
    storageProgressKey: 'bytecraft_phase1_progress_v1',
    flushIntervalMs: 12000,
    maxBatchSize: 25,
    maxLocalEvents: 2000,
    requestTimeoutMs: 7000,
  },

  stages: [
    { id: 'reuniao_chefe', label: 'Reunião com o Chefe', shortLabel: 'Reunião', order: 0 },
    { id: 'heranca_classes', label: '1. Herança e Classes', shortLabel: 'Herança', order: 1 },
    { id: 'atributos_metodos', label: '2. Atributos e Métodos', shortLabel: 'Atributos', order: 2 },
    { id: 'encapsulamento', label: '3. Encapsulamento', shortLabel: 'Encapsulamento', order: 3 },
    { id: 'refatoracao', label: '4. Refatoração POO', shortLabel: 'Refatoração', order: 4 },
  ],

  errorCategories: {
    heranca_especializacao: 'Herança e Especialização',
    encapsulamento_visibilidade: 'Encapsulamento e Visibilidade',
    refatoracao_duplicacao: 'Refatoração e Duplicação',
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
