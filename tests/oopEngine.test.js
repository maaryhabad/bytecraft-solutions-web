import { describe, it, expect, beforeEach, vi } from 'vitest';
import { OopEngine, PHASES_MAP, PHASES_ORDER } from '../js/oopEngine.js';

function createMockTelemetry() {
  const events = [];
  const attempts = new Map();
  return {
    events,
    phase: 'fase_1_petshop',
    setPhase: vi.fn(function (phaseId) {
      this.phase = phaseId;
    }),
    markStageStart: vi.fn(),
    incrementStageAttempt: vi.fn((stage, phase) => {
      const key = `${phase}::${stage}`;
      const next = (attempts.get(key) || 0) + 1;
      attempts.set(key, next);
      return next;
    }),
    trackEvent: vi.fn((payload) => {
      events.push(payload);
      return payload;
    }),
  };
}

function solvePhaseCompletely(engine) {
  const data = engine.getPhaseData();

  // Reunião com o Chefe
  for (let i = 0; i < data.meetingSteps.length; i += 1) {
    engine.advanceMeetingStep();
  }

  // Etapa 1: Modelagem
  for (const ent of data.stage1Entities) {
    engine.assignStage1Role(ent.id, ent.expectedRole);
  }
  const s1 = engine.validateStage1();
  expect(s1.passed).toBe(true);

  // Etapa 2: Atributos e Métodos
  for (const m of data.stage2Members) {
    const res = engine.assignStage2Member(m.id, m.expectedClass);
    expect(res.accepted).toBe(true);
  }
  const s2 = engine.validateStage2();
  expect(s2.passed).toBe(true);

  // Etapa 3: Encapsulamento
  for (const item of data.stage3Members) {
    engine.assignStage3Visibility(item.id, item.expectedVisibility);
  }
  const s3 = engine.validateStage3();
  expect(s3.passed).toBe(true);

  // Etapa 4: Refatoração
  for (const step of data.stage4Steps) {
    const correctOpt = step.options.find((o) => o.correct);
    engine.selectStage4Option(step.id, correctOpt.id);
  }
  const s4 = engine.validateStage4();
  expect(s4.passed).toBe(true);
  expect(s4.phaseCompleted).toBe(true);
}

describe('OopEngine — Integridade pedagógica e validação das 3 fases', () => {
  let telemetry;
  let onStateChange;
  let engine;

  beforeEach(() => {
    telemetry = createMockTelemetry();
    onStateChange = vi.fn();
    engine = new OopEngine(telemetry, onStateChange);
  });

  describe('Integridade estrutural dos dados das 3 fases', () => {
    it.each(PHASES_ORDER)('valida consistência dos dados da fase %s', (phaseId) => {
      const data = PHASES_MAP[phaseId];
      expect(data.meetingSteps.length).toBeGreaterThanOrEqual(3);
      expect(data.stage1Entities).toHaveLength(6);

      const baseEntities = data.stage1Entities.filter((e) => e.expectedRole === 'base');
      const subclasses = data.stage1Entities.filter((e) => e.expectedRole === 'subclass');
      const externals = data.stage1Entities.filter((e) => e.expectedRole === 'external');
      expect(baseEntities).toHaveLength(1);
      expect(subclasses).toHaveLength(3);
      expect(externals).toHaveLength(2);

      const validClassIds = new Set(data.stage2Classes.map((c) => c.id));
      for (const m of data.stage2Members) {
        expect(validClassIds.has(m.expectedClass)).toBe(true);
      }

      for (const item of data.stage3Members) {
        expect(['public', 'protected', 'private']).toContain(item.expectedVisibility);
      }

      expect(data.stage4Steps.length).toBeGreaterThanOrEqual(3);
      for (const step of data.stage4Steps) {
        const correctCount = step.options.filter((o) => o.correct).length;
        expect(correctCount).toBe(1);
      }

      for (const stage of [
        'reuniao_chefe',
        'heranca_classes',
        'atributos_metodos',
        'encapsulamento',
        'refatoracao',
      ]) {
        expect((data.hintsByStage[stage] || []).length).toBeGreaterThanOrEqual(2);
      }
    });
  });

  describe('Reunião, navegação de etapas e dicas graduais', () => {
    it('avança, retrocede e conclui a reunião emitindo evento de telemetria', () => {
      expect(engine.getNextPendingStage()).toBe('reuniao_chefe');

      const step1 = engine.advanceMeetingStep();
      expect(step1).toEqual({ completed: false, stepIndex: 1 });

      engine.previousMeetingStep();
      expect(engine.getState().meetingStepIndex).toBe(0);

      engine.advanceMeetingStep();
      engine.advanceMeetingStep();
      const done = engine.advanceMeetingStep();
      expect(done).toEqual({ completed: true });
      expect(engine.getState().meetingCompleted).toBe(true);
      expect(engine.getState().activeStage).toBe('heranca_classes');
      expect(engine.getNextPendingStage()).toBe('heranca_classes');
      expect(telemetry.events.some((e) => e.tipoEvento === 'meeting_completed')).toBe(true);
    });

    it('revela dicas gradualmente até o limite e registra telemetria', () => {
      const h1 = engine.revealNextHint('heranca_classes');
      const h2 = engine.revealNextHint('heranca_classes');
      const h3 = engine.revealNextHint('heranca_classes');
      const h4 = engine.revealNextHint('heranca_classes');

      expect(h1.revealed).toBe(true);
      expect(h1.current).toBe(1);
      expect(h2.current).toBe(2);
      expect(h3.current).toBe(3);
      expect(h4.revealed).toBe(false);
      expect(engine.getState().sessionStats.hintsOpened).toBe(3);
      expect(telemetry.events.filter((e) => e.tipoEvento === 'hint_opened')).toHaveLength(3);
    });
  });

  describe('Etapa 1 — Modelagem e Herança', () => {
    it('emite alertas pedagógicos imediatos para classificações incorretas e informações para corretas', () => {
      const extAsSub = engine.assignStage1Role('Veterinario', 'subclass');
      expect(extAsSub.type).toBe('warning');
      expect(extAsSub.message).toContain('NÃO é');

      const baseAsSub = engine.assignStage1Role('Animal', 'subclass');
      expect(baseAsSub.type).toBe('warning');

      const subAsBase = engine.assignStage1Role('Cachorro', 'base');
      expect(subAsBase.type).toBe('warning');

      const subAsExt = engine.assignStage1Role('Gato', 'external');
      expect(subAsExt.type).toBe('warning');

      const okBase = engine.assignStage1Role('Animal', 'base');
      expect(okBase.type).toBe('info');
    });

    it('reprova modelagem incompleta/incorreta e aprova quando 6/6 estão corretas', () => {
      const failIncomplete = engine.validateStage1();
      expect(failIncomplete.passed).toBe(false);
      expect(failIncomplete.issues).toHaveLength(6);

      engine.assignStage1Role('Animal', 'subclass');
      engine.assignStage1Role('Cachorro', 'base');
      engine.assignStage1Role('Gato', 'external');
      engine.assignStage1Role('Papagaio', 'subclass');
      engine.assignStage1Role('Veterinario', 'subclass');
      engine.assignStage1Role('NotaFiscal', 'external');

      const failWrong = engine.validateStage1();
      expect(failWrong.passed).toBe(false);
      expect(failWrong.issues.length).toBeGreaterThanOrEqual(4);
      expect(telemetry.events.some((e) => e.tipoEvento === 'attempt_error')).toBe(true);

      // Corrige tudo
      for (const ent of engine.getPhaseData().stage1Entities) {
        engine.assignStage1Role(ent.id, ent.expectedRole);
      }
      const pass = engine.validateStage1();
      expect(pass.passed).toBe(true);
      expect(engine.getState().completedStages.heranca_classes).toBe(true);
      expect(telemetry.events.some((e) => e.tipoEvento === 'attempt_success')).toBe(true);
    });
  });

  describe('Etapa 2 — Atributos e Métodos', () => {
    it('rejeita atribuições incompatíveis com explicação didática e aceita corretas', () => {
      const unknown = engine.assignStage2Member('inexistente', 'Animal');
      expect(unknown.accepted).toBe(false);

      const commonInSub = engine.assignStage2Member('nome', 'Cachorro');
      expect(commonInSub.accepted).toBe(false);
      expect(commonInSub.message).toContain('Animal');

      const specificInBase = engine.assignStage2Member('latir', 'Animal');
      expect(specificInBase.accepted).toBe(false);

      const crossSpecies = engine.assignStage2Member('voar', 'Cachorro');
      expect(crossSpecies.accepted).toBe(false);

      const ok = engine.assignStage2Member('voar', 'Papagaio');
      expect(ok.accepted).toBe(true);

      const cleared = engine.assignStage2Member('voar', null);
      expect(cleared).toEqual({ accepted: true, cleared: true });
    });

    it('reprova validação com membros pendentes e aprova quando todos estão alocados', () => {
      const fail = engine.validateStage2();
      expect(fail.passed).toBe(false);
      expect(fail.summary).toContain('Faltam');

      for (const m of engine.getPhaseData().stage2Members) {
        engine.assignStage2Member(m.id, m.expectedClass);
      }
      const pass = engine.validateStage2();
      expect(pass.passed).toBe(true);
      expect(engine.getState().completedStages.atributos_metodos).toBe(true);
    });
  });

  describe('Etapa 3 — Encapsulamento', () => {
    it('detecta todas as falhas de visibilidade (público/protegido/privado) e aprova quando blindado', () => {
      // Testa todas as combinações incorretas
      engine.assignStage3Visibility('historicoMedico', 'public'); // esperado private
      engine.assignStage3Visibility('cpfTutor', 'protected'); // esperado private
      engine.assignStage3Visibility('energiaBase', 'private'); // esperado protected
      engine.assignStage3Visibility('emitirSom_vis', 'private'); // esperado public
      // saldoConta e registrarVacina não definidos

      const fail1 = engine.validateStage3();
      expect(fail1.passed).toBe(false);
      expect(fail1.results.find((r) => r.id === 'historicoMedico').feedback).toContain(
        'VULNERÁVEL'
      );
      expect(fail1.results.find((r) => r.id === 'energiaBase').feedback).toContain('Bloqueado');
      expect(fail1.results.find((r) => r.id === 'emitirSom_vis').feedback).toContain(
        'Acesso bloqueado'
      );

      // Testa protected com public
      engine.assignStage3Visibility('energiaBase', 'public');
      const fail2 = engine.validateStage3();
      expect(fail2.results.find((r) => r.id === 'energiaBase').feedback).toContain('Exposto');

      // Corrige todos
      for (const item of engine.getPhaseData().stage3Members) {
        engine.assignStage3Visibility(item.id, item.expectedVisibility);
      }
      const pass = engine.validateStage3();
      expect(pass.passed).toBe(true);
      expect(engine.getState().completedStages.encapsulamento).toBe(true);
    });
  });

  describe('Etapa 4 — Refatoração, UML ao vivo e conclusão multi-fase', () => {
    it('gera preview de código dinâmico e reprova escolhas procedural/acopladas', () => {
      const initialPreview = engine.buildStage4PreviewCode();
      expect(initialPreview).toContain('Aguardando sua escolha');

      const step1 = engine.getPhaseData().stage4Steps[0];
      const wrongOpt = step1.options.find((o) => !o.correct);
      engine.selectStage4Option(step1.id, wrongOpt.id);

      const updatedPreview = engine.buildStage4PreviewCode();
      expect(updatedPreview).toContain(wrongOpt.previewSnippet);

      const fail = engine.validateStage4();
      expect(fail.passed).toBe(false);
      expect(fail.stepResults.some((r) => !r.ok)).toBe(true);
    });

    it('atualiza diagrama UML ao vivo com símbolos de visibilidade (+, #, -)', () => {
      engine.assignStage1Role('Animal', 'base');
      engine.assignStage1Role('Cachorro', 'subclass');
      engine.assignStage2Member('nome', 'Animal');
      engine.assignStage2Member('emitirSom', 'Animal');
      engine.assignStage3Visibility('historicoMedico', 'private');
      engine.assignStage3Visibility('energiaBase', 'protected');
      engine.assignStage3Visibility('registrarVacina', 'public');

      const uml = engine.getDynamicUmlModel();
      const animalBox = uml.classes.find((c) => c.name === 'Animal');
      expect(animalBox.hierarchyConfirmed).toBe(true);
      expect(animalBox.attributes).toContain('+ nome: string');
      expect(animalBox.attributes).toContain('- historicoMedico: Vacina[]');
      expect(animalBox.attributes).toContain('# energiaBase: number');
      expect(animalBox.methods).toContain('+ registrarVacina(vacina)');
    });

    it('permite completar todas as 3 fases com isolamento de estado e graduação final', () => {
      expect(engine.setCurrentPhase('fase_invalida')).toBe(false);
      expect(engine.areAllPhasesCompleted()).toBe(false);

      // Fase 1
      solvePhaseCompletely(engine);
      expect(engine.getProgressRatio()).toBe(1);
      expect(engine.getCompletedTechnicalCount()).toBe(4);
      expect(engine.getNextPhaseId()).toBe('fase_2_pagamentos');

      // Fase 2
      expect(engine.setCurrentPhase('fase_2_pagamentos')).toBe(true);
      expect(engine.getState().phaseCompleted).toBe(false);
      solvePhaseCompletely(engine);
      expect(engine.getNextPhaseId()).toBe('fase_3_clinica');

      // Fase 3
      expect(engine.setCurrentPhase('fase_3_clinica')).toBe(true);
      solvePhaseCompletely(engine);
      expect(engine.getNextPhaseId()).toBeNull();
      expect(engine.areAllPhasesCompleted()).toBe(true);

      const allStatus = engine.getAllPhasesStatus();
      expect(allStatus.every((p) => p.phaseCompleted && p.techDone === 4)).toBe(true);
      expect(telemetry.events.filter((e) => e.tipoEvento === 'phase_completed')).toHaveLength(3);
    });
  });
});
