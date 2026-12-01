/**
 * ByteCraft Solutions — Motor Pedagógico de POO (Fase 1: "O caos no PetShop")
 *
 * Estrutura modular preparada para expansão de novas fases.
 * Implementa validação pedagógica imediata, medição de validationMs,
 * dicas graduais e geração dinâmica do esquema UML no Caderno do Trainee.
 */

export const PHASE_1_DATA = {
  id: 'fase_1_petshop',
  title: 'Fase 1: O caos no PetShop',
  clientName: 'PetShop Patinhas Felizes',
  summary:
    'O PetShop Patinhas Felizes armazena todos os animais em uma lista genérica sem modelagem orientada a objetos. Sua missão como Trainee na ByteCraft Solutions é estruturar a hierarquia de classes, distribuir atributos e métodos, proteger dados sensíveis com encapsulamento e refatorar o código legado.',

  meetingSteps: [
    {
      speaker: 'Carlos (Tech Lead — ByteCraft)',
      role: 'Mentor',
      avatar: '👨‍💻',
      text: 'Bem-vindo(a) ao seu primeiro projeto na ByteCraft Solutions! Acabamos de receber um pedido urgente do PetShop Patinhas Felizes. O sistema atual deles entrou em colapso.',
      highlight: 'Objetivo: aplicar Programação Orientada a Objetos para organizar o sistema.',
    },
    {
      speaker: 'Dona Helena (Cliente — Patinhas Felizes)',
      role: 'Cliente',
      avatar: '🐾',
      text: 'Nosso sistema antigo mistura tudo numa lista genérica! Ontem um cachorro apareceu com "voar()" no cadastro, e um bug externo zerou o histórico médico e o CPF de vários tutores.',
      highlight: 'Problemas detectados: falta de Herança, comportamentos misturados e dados sem Encapsulamento.',
    },
    {
      speaker: 'Carlos (Tech Lead — ByteCraft)',
      role: 'Mentor',
      avatar: '👨‍💻',
      text: 'Além disso, o código de atendimento tem dezenas de if/else repetidos checando tipo de animal. Use seu Caderno do Trainee sempre que precisar de revisão ou dicas e siga até a Estação de Trabalho para resolver as 4 etapas!',
      highlight: 'Etapas no Terminal: 1) Herança  2) Atributos/Métodos  3) Encapsulamento  4) Refatoração.',
    },
  ],

  hintsByStage: {
    reuniao_chefe: [
      {
        level: 1,
        title: 'Dica 1 — Onde começar',
        text: 'Converse com o Chefe na Sala de Reunião (ou clique diretamente na mesa de reunião no cenário 3D) para entender os requisitos do PetShop.',
      },
      {
        level: 2,
        title: 'Dica 2 — Controles',
        text: 'Use WASD ou as setas para caminhar pelo escritório, ou clique diretamente na estação desejada. Ao se aproximar, pressione E para interagir.',
      },
    ],
    heranca_classes: [
      {
        level: 1,
        title: 'Dica 1 — Regra "É-UM" da Herança',
        text: 'Herança representa uma relação "É-UM": uma subclasse deve ser um tipo específico da classe base. Pergunte-se: "X é um Animal?"',
      },
      {
        level: 2,
        title: 'Dica 2 — Nem tudo herda de Animal',
        text: 'Entidades que apenas interagem com animais (como profissionais ou documentos financeiros) não devem herdar de Animal. Elas são classes independentes.',
      },
      {
        level: 3,
        title: 'Dica 3 — Estrutura esperada',
        text: 'Defina Animal como Classe Base; Cachorro, Gato e Papagaio como Subclasses de Animal; Veterinario e NotaFiscal como entidades que não herdam de Animal.',
      },
    ],
    atributos_metodos: [
      {
        level: 1,
        title: 'Dica 1 — Generalização na Classe Base',
        text: 'Atributos e comportamentos comuns a TODOS os animais (como nome, idade e emitirSom()) devem ficar na classe base Animal para evitar duplicação.',
      },
      {
        level: 2,
        title: 'Dica 2 — Especialização nas Subclasses',
        text: 'Cada subclasse recebe apenas características próprias daquela espécie (ex.: latir() e raca em Cachorro; miar() e pelagem em Gato; voar() e envergaduraAsas em Papagaio).',
      },
      {
        level: 3,
        title: 'Dica 3 — Polimorfismo no emitirSom()',
        text: 'Coloque emitirSom() em Animal: assim todas as subclasses herdam esse contrato e podem sobrescrevê-lo com o som específico de cada espécie.',
      },
    ],
    encapsulamento: [
      {
        level: 1,
        title: 'Dica 1 — Os três níveis de visibilidade',
        text: 'Privado (-) restringe o acesso à própria classe; Protegido (#) libera para a classe e subclasses; Público (+) expõe a interface segura para o resto do sistema.',
      },
      {
        level: 2,
        title: 'Dica 2 — Protegendo dados sensíveis',
        text: 'Dados críticos como historicoMedico, cpfTutor e saldoConta devem ser privados para impedir que bugs externos alterem valores diretamente sem validação.',
      },
      {
        level: 3,
        title: 'Dica 3 — Interface pública vs acesso de subclasses',
        text: 'Deixe emitirSom() e registrarVacina() como públicos (são a porta de entrada segura), e energiaBase como protegido para que Cachorro, Gato e Papagaio possam usá-lo.',
      },
    ],
    refatoracao: [
      {
        level: 1,
        title: 'Dica 1 — Substituindo condicionais por polimorfismo',
        text: 'Quando um código usa vários if/else checando "animal.tipo", o ideal em POO é delegar o comportamento à própria instância chamando métodos polimórficos.',
      },
      {
        level: 2,
        title: 'Dica 2 — Eliminando código duplicado (DRY)',
        text: 'Regras repetidas em vários lugares (como validar peso ou registrar vacina) devem ser centralizadas uma única vez em métodos encapsulados da classe base Animal.',
      },
      {
        level: 3,
        title: 'Dica 3 — Instâncias reais das subclasses',
        text: 'Em vez de objetos genéricos com strings mágicas ({ tipo: "cachorro" }), crie instâncias reais (new Cachorro(...), new Gato(...), new Papagaio(...)) na lista de atendimento.',
      },
    ],
  },

  // Etapa 1: Herança e Classes
  stage1Entities: [
    {
      id: 'Animal',
      label: 'Animal',
      hint: 'Representa o conceito geral de todos os pets atendidos.',
      expectedRole: 'base',
    },
    {
      id: 'Cachorro',
      label: 'Cachorro',
      hint: 'Espécie canina atendida no PetShop.',
      expectedRole: 'subclass',
    },
    {
      id: 'Gato',
      label: 'Gato',
      hint: 'Espécie felina atendida no PetShop.',
      expectedRole: 'subclass',
    },
    {
      id: 'Papagaio',
      label: 'Papagaio',
      hint: 'Ave atendida no PetShop.',
      expectedRole: 'subclass',
    },
    {
      id: 'Veterinario',
      label: 'Veterinario',
      hint: 'Profissional responsável pelas consultas clínicas.',
      expectedRole: 'external',
    },
    {
      id: 'NotaFiscal',
      label: 'NotaFiscal',
      hint: 'Documento fiscal emitido após o pagamento do serviço.',
      expectedRole: 'external',
    },
  ],

  // Etapa 2: Atributos e Métodos
  stage2Classes: [
    { id: 'Animal', label: 'Animal (Classe Base)', subtitle: 'Comum a todos os pets' },
    { id: 'Cachorro', label: 'Cachorro', subtitle: 'extends Animal' },
    { id: 'Gato', label: 'Gato', subtitle: 'extends Animal' },
    { id: 'Papagaio', label: 'Papagaio', subtitle: 'extends Animal' },
  ],

  stage2Members: [
    {
      id: 'nome',
      signature: 'nome: string',
      kind: 'atributo',
      expectedClass: 'Animal',
      reasonCommon: 'Todo animal do PetShop possui um nome. Mantê-lo em Animal evita repetir esse atributo em cada subclasse.',
    },
    {
      id: 'idade',
      signature: 'idade: number',
      kind: 'atributo',
      expectedClass: 'Animal',
      reasonCommon: 'Idade é uma característica universal dos animais atendidos — pertence à superclasse Animal.',
    },
    {
      id: 'emitirSom',
      signature: 'emitirSom(): string',
      kind: 'metodo',
      expectedClass: 'Animal',
      reasonCommon: 'emitirSom() define o contrato polimórfico em Animal; cada subclasse pode especializar o som emitido.',
    },
    {
      id: 'raca',
      signature: 'raca: string',
      kind: 'atributo',
      expectedClass: 'Cachorro',
      reasonSpecific: 'No contexto deste cadastro do PetShop, raca especializa os cães (ex.: Labrador, Poodle).',
    },
    {
      id: 'latir',
      signature: 'latir(): void',
      kind: 'metodo',
      expectedClass: 'Cachorro',
      reasonSpecific: 'Latir é um comportamento específico da classe Cachorro.',
    },
    {
      id: 'buscarBolinha',
      signature: 'buscarBolinha(): void',
      kind: 'metodo',
      expectedClass: 'Cachorro',
      reasonSpecific: 'buscarBolinha() é uma recreação específica modelada para Cachorro.',
    },
    {
      id: 'pelagem',
      signature: 'pelagem: string',
      kind: 'atributo',
      expectedClass: 'Gato',
      reasonSpecific: 'O atributo pelagem (curta, longa, tricolor) especializa a ficha de Gato.',
    },
    {
      id: 'miar',
      signature: 'miar(): void',
      kind: 'metodo',
      expectedClass: 'Gato',
      reasonSpecific: 'Miar é um comportamento exclusivo da subclasse Gato.',
    },
    {
      id: 'envergaduraAsas',
      signature: 'envergaduraAsas: number',
      kind: 'atributo',
      expectedClass: 'Papagaio',
      reasonSpecific: 'Apenas aves como Papagaio possuem asas e envergaduraAsas.',
    },
    {
      id: 'voar',
      signature: 'voar(): void',
      kind: 'metodo',
      expectedClass: 'Papagaio',
      reasonSpecific: 'Voar é comportamento específico de Papagaio — jamais deve ser atribuído a Cachorro ou Gato!',
    },
  ],

  // Etapa 3: Encapsulamento
  stage3Members: [
    {
      id: 'historicoMedico',
      owner: 'Animal',
      member: 'historicoMedico: Vacina[]',
      context: 'Prontuário clínico com vacinas e alergias do pet.',
      expectedVisibility: 'private',
      bugScenario: 'Bug externo tenta executar `pet.historicoMedico = []` apagando o prontuário.',
      explanation:
        'Deve ser PRIVADO (-): apenas métodos validados da própria classe Animal devem modificar o prontuário.',
    },
    {
      id: 'cpfTutor',
      owner: 'Tutor',
      member: 'cpfTutor: string',
      context: 'Documento pessoal sensível do responsável (LGPD).',
      expectedVisibility: 'private',
      bugScenario: 'Módulo de relatório tenta ler e alterar `tutor.cpfTutor` sem mascaramento.',
      explanation:
        'Deve ser PRIVADO (-): dados pessoais sensíveis ficam protegidos e só são expostos via método seguro (ex.: obterCpfMascarado()).',
    },
    {
      id: 'energiaBase',
      owner: 'Animal',
      member: 'energiaBase: number',
      context: 'Nível interno de energia usado pelas subclasses ao brincar ou voar.',
      expectedVisibility: 'protected',
      bugScenario: 'Subclasses (Cachorro/Papagaio) precisam ajustar energia, mas código externo não pode zerá-la.',
      explanation:
        'Deve ser PROTEGIDO (#): impede alteração externa direta, mas permite que as subclasses de Animal acessem e atualizem o valor.',
    },
    {
      id: 'emitirSom_vis',
      owner: 'Animal',
      member: 'emitirSom(): string',
      context: 'Método usado pela recepção para identificar o comportamento do pet.',
      expectedVisibility: 'public',
      bugScenario: 'Sistema de atendimento chama `animal.emitirSom()` durante o check-in.',
      explanation:
        'Deve ser PÚBLICO (+): faz parte da interface pública polimórfica que outros módulos precisam invocar.',
    },
    {
      id: 'registrarVacina',
      owner: 'Animal',
      member: 'registrarVacina(vacina): boolean',
      context: 'Método seguro que valida a data/lote antes de salvar no histórico médico.',
      expectedVisibility: 'public',
      bugScenario: 'Veterinário chama `animal.registrarVacina("Antirrábica")` pela tela de consulta.',
      explanation:
        'Deve ser PÚBLICO (+): é o método controlado (porta de entrada) que protege o atributo privado historicoMedico.',
    },
    {
      id: 'saldoConta',
      owner: 'Tutor',
      member: 'saldoConta: number',
      context: 'Saldo de créditos do cliente no PetShop.',
      expectedVisibility: 'private',
      bugScenario: 'Bug de carrinho tenta fazer `tutor.saldoConta = -9999` diretamente.',
      explanation:
        'Deve ser PRIVADO (-): alterações financeiras devem passar apenas por métodos validados como creditar() e debitar().',
    },
  ],

  // Etapa 4: Refatoração
  stage4LegacyCode: `// CÓDIGO LEGADO PROCEDURAL (CAOS NO PETSHOP)
function processarAtendimento(listaAnimais) {
  for (const pet of listaAnimais) {
    if (pet.tipo === "cachorro") {
      if (!pet.nome || pet.peso <= 0) throw Error("Dados inválidos");
      console.log(pet.nome + ": Au au!");
      pet.historico.push("Banho canino");
    } else if (pet.tipo === "gato") {
      if (!pet.nome || pet.peso <= 0) throw Error("Dados inválidos");
      console.log(pet.nome + ": Miau!");
      pet.historico.push("Escovação felina");
    } else if (pet.tipo === "papagaio") {
      if (!pet.nome || pet.peso <= 0) throw Error("Dados inválidos");
      console.log(pet.nome + ": Olá!");
      pet.historico.push("Cuidado de asas");
    }
  }
}`,

  stage4Steps: [
    {
      id: 'polimorfismo',
      title: 'Decisão 1 — Eliminar cadeia repetitiva de if / else if',
      prompt: 'Como substituir as verificações `if (pet.tipo === ...)` para que novos animais possam ser adicionados sem alterar `processarAtendimento`?',
      options: [
        {
          id: 'switch_tipo',
          label: 'Trocar os if/else por um switch(pet.tipo) com um case para cada animal.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Um switch(pet.tipo) continua acoplado a strings mágicas e exige modificar essa função toda vez que surgir uma nova espécie. Em POO, usamos polimorfismo!',
          previewSnippet: `  // Ainda acoplado a strings mágicas:
  switch (pet.tipo) { case "cachorro": ... }`,
        },
        {
          id: 'polimorfismo_ok',
          label: 'Usar Polimorfismo: invocar `animal.emitirSom()` e `animal.realizarCuidado()` diretamente em cada instância.',
          correct: true,
          feedback:
            'Excelente! Com polimorfismo, `processarAtendimento` trata qualquer `Animal` de forma uniforme e aberta à extensão (Princípio Aberto/Fechado).',
          previewSnippet: `function processarAtendimento(animais) {
  for (const animal of animais) {
    console.log(\`\${animal.obterNome()}: \${animal.emitirSom()}\`);
    animal.realizarCuidado();
  }
}`,
        },
        {
          id: 'funcoes_copiadas',
          label: 'Criar três funções separadas (atenderCachorro, atenderGato, atenderPapagaio) copiando o laço for.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Copiar o mesmo laço em três funções aumenta a duplicação de código (viola DRY) e dificulta a manutenção.',
          previewSnippet: `  // Código duplicado em 3 funções diferentes...`,
        },
      ],
    },
    {
      id: 'extracao_validacao',
      title: 'Decisão 2 — Eliminar validação duplicada e acesso direto ao histórico',
      prompt: 'A checagem `if (!pet.nome || pet.peso <= 0)` e `pet.historico.push(...)` está repetida 3 vezes. Qual a melhor refatoração?',
      options: [
        {
          id: 'duplicar_subclasses',
          label: 'Copiar a validação de peso e nome dentro de Cachorro, Gato e Papagaio separadamente.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Se a regra é igual para todos os animais, copiá-la nas subclasses gera duplicação. Centralize o que é comum na classe base Animal!',
          previewSnippet: `  // Validação repetida nas 3 subclasses...`,
        },
        {
          id: 'centralizar_base',
          label: 'Centralizar a validação no construtor/setter da classe base `Animal` e usar o método encapsulado `registrarCuidado()`.',
          correct: true,
          feedback:
            'Perfeito! Regra definida uma única vez em `Animal` (DRY) e histórico protegido por encapsulamento.',
          previewSnippet: `class Animal {
  #historico = [];
  constructor(nome, peso) {
    if (!nome || peso <= 0) throw new Error("Dados inválidos");
    this.nome = nome;
    this.peso = peso;
  }
  registrarCuidado(item) { this.#historico.push(item); }
}`,
        },
        {
          id: 'remover_validacao',
          label: 'Apagar a validação de nome e peso para deixar o código mais curto.',
          correct: false,
          errorCategory: 'encapsulamento_visibilidade',
          feedback:
            'Refatorar melhora a estrutura SEM remover proteções de integridade! Sem validação, objetos inválidos voltam a causar bugs.',
          previewSnippet: `  // Sem validação: dados inválidos entram no sistema!`,
        },
      ],
    },
    {
      id: 'instanciacao_tipada',
      title: 'Decisão 3 — Substituir objetos genéricos da lista do PetShop',
      prompt: 'Como os pets devem ser criados e passados para `processarAtendimento(animais)`?',
      options: [
        {
          id: 'instancias_reais',
          label: 'Instanciar subclasses reais (`new Cachorro(...)`, `new Gato(...)`, `new Papagaio(...)`) em um array polimórfico.',
          correct: true,
          feedback:
            'Muito bem! Cada objeto agora nasce com sua própria classe, estado encapsulado e comportamento polimórfico.',
          previewSnippet: `const filaPetShop = [
  new Cachorro("Thor", 14, "Labrador"),
  new Gato("Luna", 4.2, "Siamês"),
  new Papagaio("Loro", 0.45, 38),
];
processarAtendimento(filaPetShop);`,
        },
        {
          id: 'flags_booleanas',
          label: 'Continuar com objetos literais e adicionar flags como `{ ehCachorro: true, podeVoar: false }`.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Flags booleanas em objetos genéricos mantêm o caos original: atributos irrelevantes se misturam e não há garantia de comportamento.',
          previewSnippet: `  // Objetos inchados com flags contraditórias...`,
        },
        {
          id: 'strings_csv',
          label: 'Armazenar cada pet como uma string separada por vírgula ("Thor,cachorro,14").',
          correct: false,
          errorCategory: 'outro',
          feedback:
            'Strings soltas obrigam fazer parsing manual o tempo todo e desperdiçam todos os benefícios da modelagem orientada a objetos.',
          previewSnippet: `  // Strings soltas sem tipagem nem métodos...`,
        },
      ],
    },
  ],
};

export class OopEngine {
  constructor(telemetry, onStateChange) {
    this.telemetry = telemetry;
    this.onStateChange = onStateChange || (() => {});

    this.state = {
      meetingCompleted: false,
      meetingStepIndex: 0,
      completedStages: {
        reuniao_chefe: false,
        heranca_classes: false,
        atributos_metodos: false,
        encapsulamento: false,
        refatoracao: false,
      },
      activeStage: 'reuniao_chefe',
      phaseCompleted: false,

      // Estado dos desafios
      stage1Assignments: {}, // { Animal: 'base', ... }
      stage2Assignments: {}, // { nome: 'Animal', ... }
      stage3Assignments: {}, // { historicoMedico: 'private', ... }
      stage4Selections: {}, // { polimorfismo: 'polimorfismo_ok', ... }

      // Controle de dicas reveladas por etapa (nível máximo revelado)
      revealedHints: {
        reuniao_chefe: 0,
        heranca_classes: 0,
        atributos_metodos: 0,
        encapsulamento: 0,
        refatoracao: 0,
      },

      // Resumo da própria sessão do aluno
      sessionStats: {
        hintsOpened: 0,
        errorsCount: 0,
        validationsCount: 0,
      },
    };
  }

  getPhaseData() {
    return PHASE_1_DATA;
  }

  getState() {
    return this.state;
  }

  getProgressRatio() {
    const keys = ['reuniao_chefe', 'heranca_classes', 'atributos_metodos', 'encapsulamento', 'refatoracao'];
    const done = keys.filter((k) => this.state.completedStages[k]).length;
    return done / keys.length;
  }

  getCompletedTechnicalCount() {
    const keys = ['heranca_classes', 'atributos_metodos', 'encapsulamento', 'refatoracao'];
    return keys.filter((k) => this.state.completedStages[k]).length;
  }

  getNextPendingStage() {
    if (!this.state.completedStages.reuniao_chefe) return 'reuniao_chefe';
    const order = ['heranca_classes', 'atributos_metodos', 'encapsulamento', 'refatoracao'];
    return order.find((id) => !this.state.completedStages[id]) || 'refatoracao';
  }

  setActiveStage(stageId) {
    this.state.activeStage = stageId;
    this.telemetry.markStageStart(stageId);
    this.onStateChange(this.state);
  }

  advanceMeetingStep() {
    const maxIndex = PHASE_1_DATA.meetingSteps.length - 1;
    if (this.state.meetingStepIndex < maxIndex) {
      this.state.meetingStepIndex += 1;
      this.onStateChange(this.state);
      return { completed: false, stepIndex: this.state.meetingStepIndex };
    }
    return this.completeMeeting();
  }

  previousMeetingStep() {
    if (this.state.meetingStepIndex > 0) {
      this.state.meetingStepIndex -= 1;
      this.onStateChange(this.state);
    }
  }

  completeMeeting() {
    if (!this.state.meetingCompleted) {
      this.state.meetingCompleted = true;
      this.state.completedStages.reuniao_chefe = true;
      this.state.activeStage = 'heranca_classes';
      this.telemetry.trackEvent({
        etapa: 'reuniao_chefe',
        tipoEvento: 'meeting_completed',
        sucesso: true,
      });
      this.telemetry.markStageStart('heranca_classes');
      this.onStateChange(this.state);
    }
    return { completed: true };
  }

  revealNextHint(stageId) {
    const list = PHASE_1_DATA.hintsByStage[stageId] || [];
    const current = this.state.revealedHints[stageId] || 0;
    if (current >= list.length) {
      return { revealed: false, hint: null, total: list.length, current };
    }
    const nextLevel = current + 1;
    this.state.revealedHints[stageId] = nextLevel;
    this.state.sessionStats.hintsOpened += 1;

    this.telemetry.trackEvent({
      etapa: stageId,
      tipoEvento: 'hint_opened',
      dicaNivel: nextLevel,
      metadata: { source: 'caderno' },
    });
    this.onStateChange(this.state);

    return {
      revealed: true,
      hint: list[nextLevel - 1],
      total: list.length,
      current: nextLevel,
    };
  }

  // ---------------------------------------------------------------------------
  // ETAPA 1: Herança e Classes
  // ---------------------------------------------------------------------------
  assignStage1Role(entityId, role) {
    const t0 = performance.now();
    this.telemetry.markStageStart('heranca_classes');
    this.state.stage1Assignments[entityId] = role;

    const entity = PHASE_1_DATA.stage1Entities.find((e) => e.id === entityId);
    let immediateFeedback = null;

    if (entity && role && role !== entity.expectedRole) {
      let msg = '';
      if (entity.expectedRole === 'external' && (role === 'subclass' || role === 'base')) {
        msg = `Atenção à relação "É-UM": ${entity.label} NÃO é um Animal! Ele colabora com o sistema do PetShop, mas não deve participar da herança de Animal.`;
      } else if (entity.id === 'Animal' && role !== 'base') {
        msg = `Animal representa o conceito mais geral (superclasse) do qual as espécies herdam. Defina-o como Classe Base.`;
      } else if (entity.expectedRole === 'subclass' && role === 'base') {
        msg = `${entity.label} é uma especialização específica, não a classe base de todos os outros pets (um Gato não é um ${entity.label}).`;
      } else if (entity.expectedRole === 'subclass' && role === 'external') {
        msg = `${entity.label} É-UM Animal! Ele deve herdar da classe base Animal para reaproveitar atributos e comportamentos comuns.`;
      }
      const validationMs = performance.now() - t0;
      immediateFeedback = {
        type: 'warning',
        title: `Conceito de Herança — ${entity.label}`,
        message: msg,
        validationMs,
      };
    } else if (entity && role === entity.expectedRole) {
      immediateFeedback = {
        type: 'info',
        title: `Boa escolha para ${entity.label}`,
        message:
          role === 'base'
            ? 'Animal atua como superclasse centralizando o que é comum.'
            : role === 'subclass'
              ? `${entity.label} herda de Animal (relação "É-UM").`
              : `${entity.label} permanece como classe independente, sem herança indevida.`,
      };
    }

    this.onStateChange(this.state);
    return immediateFeedback;
  }

  validateStage1() {
    const t0 = performance.now();
    this.telemetry.markStageStart('heranca_classes');
    const attemptNum = this.telemetry.incrementStageAttempt('heranca_classes');
    this.state.sessionStats.validationsCount += 1;

    const issues = [];
    for (const entity of PHASE_1_DATA.stage1Entities) {
      const chosen = this.state.stage1Assignments[entity.id];
      if (!chosen) {
        issues.push({
          entityId: entity.id,
          category: 'heranca_especializacao',
          text: `Falta classificar "${entity.label}".`,
        });
      } else if (chosen !== entity.expectedRole) {
        let reason = '';
        if (entity.expectedRole === 'external') {
          reason = `"${entity.label}" não é um Animal e não deve herdar dele.`;
        } else if (entity.expectedRole === 'base') {
          reason = `"${entity.label}" deve ser a Classe Base (superclasse).`;
        } else {
          reason = `"${entity.label}" deve ser Subclasse de Animal (extends Animal).`;
        }
        issues.push({
          entityId: entity.id,
          category: 'heranca_especializacao',
          text: reason,
        });
      }
    }

    const validationMs = performance.now() - t0;
    const passed = issues.length === 0;

    this.telemetry.trackEvent({
      etapa: 'heranca_classes',
      tipoEvento: 'validation_result',
      sucesso: passed,
      tentativaNum: attemptNum,
      validationMs,
      metadata: { issuesCount: issues.length },
    });

    if (!passed) {
      this.state.sessionStats.errorsCount += 1;
      const primary = issues[0];
      this.telemetry.trackEvent({
        etapa: 'heranca_classes',
        tipoEvento: 'attempt_error',
        sucesso: false,
        tentativaNum: attemptNum,
        categoriaErro: primary.category,
        descricaoErro: primary.text,
        validationMs,
      });
      this.onStateChange(this.state);
      return {
        passed: false,
        attemptNum,
        validationMs,
        issues,
        summary: 'Revise a relação "É-UM" na hierarquia: apenas espécies reais herdam de Animal.',
      };
    }

    this.state.completedStages.heranca_classes = true;
    this.telemetry.trackEvent({
      etapa: 'heranca_classes',
      tipoEvento: 'attempt_success',
      sucesso: true,
      tentativaNum: attemptNum,
      validationMs,
    });
    this.telemetry.markStageStart('atributos_metodos');
    this.onStateChange(this.state);

    return {
      passed: true,
      attemptNum,
      validationMs,
      issues: [],
      summary:
        'Hierarquia validada! Animal é a classe base, Cachorro/Gato/Papagaio são subclasses e Veterinario/NotaFiscal permanecem desacoplados.',
    };
  }

  // ---------------------------------------------------------------------------
  // ETAPA 2: Atributos e Métodos (com feedback pedagógico imediato por atribuição)
  // ---------------------------------------------------------------------------
  assignStage2Member(memberId, targetClassId) {
    const t0 = performance.now();
    this.telemetry.markStageStart('atributos_metodos');

    const member = PHASE_1_DATA.stage2Members.find((m) => m.id === memberId);
    if (!member) return { accepted: false, message: 'Membro desconhecido.' };

    const validationMs = performance.now() - t0;

    if (!targetClassId) {
      delete this.state.stage2Assignments[memberId];
      this.onStateChange(this.state);
      return { accepted: true, cleared: true };
    }

    if (targetClassId !== member.expectedClass) {
      // Erro pedagógico imediato!
      const attemptNum = this.telemetry.incrementStageAttempt('atributos_metodos');
      this.state.sessionStats.errorsCount += 1;
      this.state.sessionStats.validationsCount += 1;

      let explanation = '';
      if (member.expectedClass === 'Animal') {
        explanation = `Não coloque "${member.signature}" apenas em ${targetClassId}! ${member.reasonCommon}`;
      } else if (targetClassId === 'Animal') {
        explanation = `"${member.signature}" NÃO pertence à classe base Animal, pois nem todos os animais têm essa característica. ${member.reasonSpecific}`;
      } else {
        explanation = `Comportamento/atributo incompatível! "${member.signature}" não faz sentido em ${targetClassId}. ${member.reasonSpecific}`;
      }

      this.telemetry.trackEvent({
        etapa: 'atributos_metodos',
        tipoEvento: 'attempt_error',
        sucesso: false,
        tentativaNum: attemptNum,
        categoriaErro: 'heranca_especializacao',
        descricaoErro: `Atribuiu ${member.signature} em ${targetClassId} (esperado: ${member.expectedClass})`,
        validationMs,
      });

      this.telemetry.trackEvent({
        etapa: 'atributos_metodos',
        tipoEvento: 'validation_result',
        sucesso: false,
        tentativaNum: attemptNum,
        validationMs,
        metadata: { memberId, targetClassId, expectedClass: member.expectedClass },
      });

      this.onStateChange(this.state);
      return {
        accepted: false,
        validationMs,
        title: `Incompatibilidade em ${targetClassId}`,
        message: explanation,
      };
    }

    this.state.stage2Assignments[memberId] = targetClassId;
    this.onStateChange(this.state);

    return {
      accepted: true,
      validationMs,
      title: `Ótimo! ${member.signature} → ${targetClassId}`,
      message: member.reasonCommon || member.reasonSpecific,
    };
  }

  validateStage2() {
    const t0 = performance.now();
    this.telemetry.markStageStart('atributos_metodos');
    const attemptNum = this.telemetry.incrementStageAttempt('atributos_metodos');
    this.state.sessionStats.validationsCount += 1;

    const missing = PHASE_1_DATA.stage2Members.filter(
      (m) => this.state.stage2Assignments[m.id] !== m.expectedClass
    );
    const validationMs = performance.now() - t0;
    const passed = missing.length === 0;

    this.telemetry.trackEvent({
      etapa: 'atributos_metodos',
      tipoEvento: 'validation_result',
      sucesso: passed,
      tentativaNum: attemptNum,
      validationMs,
      metadata: { remainingCount: missing.length },
    });

    if (!passed) {
      this.state.sessionStats.errorsCount += 1;
      const firstMissing = missing[0];
      const desc = `Faltam ${missing.length} membros para associar corretamente (ex.: ${firstMissing.signature}).`;
      this.telemetry.trackEvent({
        etapa: 'atributos_metodos',
        tipoEvento: 'attempt_error',
        sucesso: false,
        tentativaNum: attemptNum,
        categoriaErro: 'heranca_especializacao',
        descricaoErro: desc,
        validationMs,
      });
      this.onStateChange(this.state);
      return {
        passed: false,
        validationMs,
        summary: desc,
      };
    }

    this.state.completedStages.atributos_metodos = true;
    this.telemetry.trackEvent({
      etapa: 'atributos_metodos',
      tipoEvento: 'attempt_success',
      sucesso: true,
      tentativaNum: attemptNum,
      validationMs,
    });
    this.telemetry.markStageStart('encapsulamento');
    this.onStateChange(this.state);

    return {
      passed: true,
      validationMs,
      summary:
        'Atributos e métodos distribuídos com precisão! O que é comum está em Animal e cada subclasse possui apenas sua especialização.',
    };
  }

  // ---------------------------------------------------------------------------
  // ETAPA 3: Encapsulamento
  // ---------------------------------------------------------------------------
  assignStage3Visibility(memberId, visibility) {
    this.telemetry.markStageStart('encapsulamento');
    this.state.stage3Assignments[memberId] = visibility;
    this.onStateChange(this.state);
  }

  validateStage3() {
    const t0 = performance.now();
    this.telemetry.markStageStart('encapsulamento');
    const attemptNum = this.telemetry.incrementStageAttempt('encapsulamento');
    this.state.sessionStats.validationsCount += 1;

    const results = PHASE_1_DATA.stage3Members.map((item) => {
      const chosen = this.state.stage3Assignments[item.id] || null;
      const ok = chosen === item.expectedVisibility;
      let feedback = item.explanation;

      if (!chosen) {
        feedback = `Defina a visibilidade de ${item.owner}.${item.member} antes de testar contra bugs.`;
      } else if (!ok) {
        if (item.expectedVisibility === 'private' && chosen === 'public') {
          feedback = `VULNERÁVEL! Como público (+), qualquer bug externo altera ${item.member} livremente. ${item.explanation}`;
        } else if (item.expectedVisibility === 'private' && chosen === 'protected') {
          feedback = `Quase lá, mas protegido (#) ainda expõe ${item.member} para todas as subclasses sem validação. ${item.explanation}`;
        } else if (item.expectedVisibility === 'protected' && chosen === 'private') {
          feedback = `Bloqueado demais! Como privado (-), nem as subclasses Cachorro/Gato/Papagaio conseguem acessar ${item.member}. Use protegido (#).`;
        } else if (item.expectedVisibility === 'protected' && chosen === 'public') {
          feedback = `Exposto demais! Como público (+), código externo consegue corromper ${item.member}. Use protegido (#) para restringir à hierarquia.`;
        } else if (item.expectedVisibility === 'public') {
          feedback = `Acesso bloqueado para o sistema! ${item.member} precisa ser público (+) para que a recepção e os veterinários consigam chamá-lo.`;
        }
      }

      return {
        id: item.id,
        owner: item.owner,
        member: item.member,
        chosen,
        expected: item.expectedVisibility,
        ok,
        bugScenario: item.bugScenario,
        feedback,
      };
    });

    const failed = results.filter((r) => !r.ok);
    const validationMs = performance.now() - t0;
    const passed = failed.length === 0;

    this.telemetry.trackEvent({
      etapa: 'encapsulamento',
      tipoEvento: 'validation_result',
      sucesso: passed,
      tentativaNum: attemptNum,
      validationMs,
      metadata: { failedCount: failed.length },
    });

    if (!passed) {
      this.state.sessionStats.errorsCount += 1;
      const primary = failed[0];
      this.telemetry.trackEvent({
        etapa: 'encapsulamento',
        tipoEvento: 'attempt_error',
        sucesso: false,
        tentativaNum: attemptNum,
        categoriaErro: 'encapsulamento_visibilidade',
        descricaoErro: `Visibilidade inadequada em ${primary.owner}.${primary.member} (escolhido: ${primary.chosen || 'nenhum'})`,
        validationMs,
      });
      this.onStateChange(this.state);
      return {
        passed: false,
        validationMs,
        results,
        summary: `${failed.length} ponto(s) ainda estão vulneráveis ou inacessíveis na simulação de bugs. Revise os destaques abaixo.`,
      };
    }

    this.state.completedStages.encapsulamento = true;
    this.telemetry.trackEvent({
      etapa: 'encapsulamento',
      tipoEvento: 'attempt_success',
      sucesso: true,
      tentativaNum: attemptNum,
      validationMs,
    });
    this.telemetry.markStageStart('refatoracao');
    this.onStateChange(this.state);

    return {
      passed: true,
      validationMs,
      results,
      summary:
        'Simulação de bugs 100% neutralizada! Dados sensíveis estão privados, energia compartilhada está protegida e os métodos seguros estão públicos.',
    };
  }

  // ---------------------------------------------------------------------------
  // ETAPA 4: Refatoração
  // ---------------------------------------------------------------------------
  selectStage4Option(stepId, optionId) {
    this.telemetry.markStageStart('refatoracao');
    this.state.stage4Selections[stepId] = optionId;

    const step = PHASE_1_DATA.stage4Steps.find((s) => s.id === stepId);
    const option = step?.options.find((o) => o.id === optionId);
    this.onStateChange(this.state);
    return option || null;
  }

  buildStage4PreviewCode() {
    const blocks = [];
    for (const step of PHASE_1_DATA.stage4Steps) {
      const selectedId = this.state.stage4Selections[step.id];
      const opt = step.options.find((o) => o.id === selectedId);
      if (opt) {
        blocks.push(`// ${step.title}\n${opt.previewSnippet}`);
      } else {
        blocks.push(`// ${step.title}\n// [Aguardando sua escolha de refatoração...]`);
      }
    }
    return blocks.join('\n\n');
  }

  validateStage4() {
    const t0 = performance.now();
    this.telemetry.markStageStart('refatoracao');
    const attemptNum = this.telemetry.incrementStageAttempt('refatoracao');
    this.state.sessionStats.validationsCount += 1;

    const stepResults = PHASE_1_DATA.stage4Steps.map((step) => {
      const chosenId = this.state.stage4Selections[step.id];
      const option = step.options.find((o) => o.id === chosenId);
      if (!option) {
        return {
          stepId: step.id,
          title: step.title,
          ok: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback: 'Selecione uma estratégia de refatoração para esta decisão.',
        };
      }
      return {
        stepId: step.id,
        title: step.title,
        ok: option.correct,
        errorCategory: option.errorCategory || 'refatoracao_duplicacao',
        feedback: option.feedback,
      };
    });

    const failed = stepResults.filter((r) => !r.ok);
    const validationMs = performance.now() - t0;
    const passed = failed.length === 0;

    this.telemetry.trackEvent({
      etapa: 'refatoracao',
      tipoEvento: 'validation_result',
      sucesso: passed,
      tentativaNum: attemptNum,
      validationMs,
      metadata: { failedCount: failed.length },
    });

    if (!passed) {
      this.state.sessionStats.errorsCount += 1;
      const primary = failed[0];
      this.telemetry.trackEvent({
        etapa: 'refatoracao',
        tipoEvento: 'attempt_error',
        sucesso: false,
        tentativaNum: attemptNum,
        categoriaErro: primary.errorCategory,
        descricaoErro: `${primary.title}: ${primary.feedback.slice(0, 140)}`,
        validationMs,
      });
      this.onStateChange(this.state);
      return {
        passed: false,
        validationMs,
        stepResults,
        summary: 'Alguma decisão ainda mantém duplicação ou acoplamento procedural. Analise o feedback pedagógico abaixo.',
      };
    }

    this.state.completedStages.refatoracao = true;
    this.telemetry.trackEvent({
      etapa: 'refatoracao',
      tipoEvento: 'attempt_success',
      sucesso: true,
      tentativaNum: attemptNum,
      validationMs,
    });

    // Verifica conclusão completa da Fase 1
    const allDone = Object.values(this.state.completedStages).every(Boolean);
    if (allDone && !this.state.phaseCompleted) {
      this.state.phaseCompleted = true;
      this.telemetry.trackEvent({
        etapa: 'refatoracao',
        tipoEvento: 'phase_completed',
        sucesso: true,
        metadata: {
          hintsOpened: this.state.sessionStats.hintsOpened,
          errorsCount: this.state.sessionStats.errorsCount,
        },
      });
    }

    this.onStateChange(this.state);
    return {
      passed: true,
      phaseCompleted: this.state.phaseCompleted,
      validationMs,
      stepResults,
      summary:
        'Refatoração concluída com excelência! O sistema do PetShop Patinhas Felizes agora está limpo, encapsulado e pronto para novas espécies.',
    };
  }

  /**
   * Gera dados estruturados para o diagrama UML dinâmico no Caderno do Trainee.
   */
  getDynamicUmlModel() {
    const classes = ['Animal', 'Cachorro', 'Gato', 'Papagaio'].map((className) => {
      const assignedMembers = PHASE_1_DATA.stage2Members.filter(
        (m) => this.state.stage2Assignments[m.id] === className
      );

      const attributes = assignedMembers
        .filter((m) => m.kind === 'atributo')
        .map((m) => `+ ${m.signature}`);
      const methods = assignedMembers
        .filter((m) => m.kind === 'metodo')
        .map((m) => `+ ${m.signature}`);

      // Enriquecimento com encapsulamento quando Etapa 3 está em andamento/concluída
      if (className === 'Animal') {
        const histVis = this.state.stage3Assignments.historicoMedico;
        const eneVis = this.state.stage3Assignments.energiaBase;
        const vacVis = this.state.stage3Assignments.registrarVacina;
        if (histVis) attributes.push(`${visSymbol(histVis)} historicoMedico: Vacina[]`);
        if (eneVis) attributes.push(`${visSymbol(eneVis)} energiaBase: number`);
        if (vacVis) methods.push(`${visSymbol(vacVis)} registrarVacina(vacina)`);
      }

      return {
        name: className,
        isBase: className === 'Animal',
        hierarchyConfirmed:
          className === 'Animal'
            ? this.state.stage1Assignments.Animal === 'base'
            : this.state.stage1Assignments[className] === 'subclass',
        attributes,
        methods,
      };
    });

    return {
      classes,
      stage1Done: this.state.completedStages.heranca_classes,
      stage2Done: this.state.completedStages.atributos_metodos,
      stage3Done: this.state.completedStages.encapsulamento,
      stage4Done: this.state.completedStages.refatoracao,
    };
  }
}

function visSymbol(vis) {
  if (vis === 'private') return '-';
  if (vis === 'protected') return '#';
  return '+';
}
