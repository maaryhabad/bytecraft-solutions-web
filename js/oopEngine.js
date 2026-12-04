/**
 * ByteCraft Solutions — Motor Pedagógico de POO (Fases 1, 2 e 3)
 *
 * - Fase 1 ("O caos no PetShop"): Classes, Herança, Atributos/Métodos, Encapsulamento e Refatoração
 * - Fase 2 ("O Labirinto dos Pagamentos"): Abstração, Contratos, Polimorfismo Real e Composição
 * - Fase 3 ("A Crise na Clínica Vida+"): Coesão, Baixo Acoplamento, LGPD e SOLID (SRP, OCP, DIP)
 */

export const PHASE_1_DATA = {
  id: 'fase_1_petshop',
  number: 1,
  shortTitle: 'Fase 1: PetShop',
  title: 'Fase 1: O caos no PetShop',
  clientName: 'PetShop Patinhas Felizes',
  summary:
    'O PetShop Patinhas Felizes armazena todos os animais em uma lista genérica sem modelagem orientada a objetos. Sua missão como Trainee na ByteCraft Solutions é estruturar a hierarquia de classes, distribuir atributos e métodos, proteger dados sensíveis com encapsulamento e refatorar o código legado.',
  victoryLead:
    'O Chefe Carlos e a Dona Helena aprovaram sua nova arquitetura orientada a objetos para o PetShop. Os servidores agora operam em verde e os pets estão perfeitamente organizados!',
  victoryConcepts: [
    'Herança (Animal → Subclasses)',
    'Atributos & Polimorfismo',
    'Encapsulamento (+ / # / -)',
    'Refatoração Limpa',
  ],
  cheatsheet: [
    {
      term: 'Herança',
      desc: 'Relação "É-UM" (subclasses herdam atributos e contratos da superclasse).',
    },
    {
      term: 'Polimorfismo',
      desc: 'Mesmo método (emitirSom()), comportamentos especializados em cada classe.',
    },
    {
      term: 'Encapsulamento',
      desc: '- privado, # protegido, + público para proteger integridade dos dados.',
    },
    {
      term: 'Refatoração',
      desc: 'Melhorar a estrutura interna sem perder validações e eliminando duplicação.',
    },
  ],
  umlConfig: {
    baseName: 'Animal',
    baseStereotype: '«superclasse»',
    subNames: ['Cachorro', 'Gato', 'Papagaio'],
    subRelation: 'extends Animal',
    encapAdditions: {
      base: [
        { id: 'historicoMedico', kind: 'attr', text: 'historicoMedico: Vacina[]' },
        { id: 'energiaBase', kind: 'attr', text: 'energiaBase: number' },
        { id: 'registrarVacina', kind: 'method', text: 'registrarVacina(vacina)' },
      ],
    },
  },
  stageCopy: {
    s1Title: 'Etapa 1: Modelagem de Herança e Classes',
    s1Desc:
      'Classifique cada entidade do PetShop segundo a relação "É-UM": defina qual é a Classe Base, quais são Subclasses de Animal e quais não devem herdar de Animal.',
    s1RoleLabels: {
      base: 'Classe Base',
      subclass: 'Subclasse de Animal',
      external: 'Não herda',
    },
    s1BaseEntityName: 'Animal',
    s2Title: 'Etapa 2: Atribuição de Atributos e Métodos',
    s2Desc:
      'Associe cada atributo ou método à classe correta. Atribuições incompatíveis exibem explicação pedagógica imediata!',
    s3Title: 'Etapa 3: Encapsulamento contra Bugs',
    s3Desc:
      'Defina a visibilidade correta (Público +, Protegido # ou Privado -) para proteger dados sensíveis do PetShop sem bloquear a interface do sistema.',
    s3Button: 'Simular Ataque de Bugs e Validar',
    s4Title: 'Etapa 4: Refatoração Orientada a Objetos',
    s4Desc:
      'Transforme o trecho procedural e repetitivo do sistema legado em uma arquitetura orientada a objetos limpa, polimórfica e fácil de manter.',
  },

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
      highlight:
        'Problemas detectados: falta de Herança, comportamentos misturados e dados sem Encapsulamento.',
    },
    {
      speaker: 'Carlos (Tech Lead — ByteCraft)',
      role: 'Mentor',
      avatar: '👨‍💻',
      text: 'Além disso, o código de atendimento tem dezenas de if/else repetidos checando tipo de animal. Use seu Caderno do Trainee sempre que precisar de revisão ou dicas e siga até a Estação de Trabalho para resolver as 4 etapas!',
      highlight:
        'Etapas no Terminal: 1) Herança  2) Atributos/Métodos  3) Encapsulamento  4) Refatoração.',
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
      reasonCommon:
        'Todo animal do PetShop possui um nome. Mantê-lo em Animal evita repetir esse atributo em cada subclasse.',
    },
    {
      id: 'idade',
      signature: 'idade: number',
      kind: 'atributo',
      expectedClass: 'Animal',
      reasonCommon:
        'Idade é uma característica universal dos animais atendidos — pertence à superclasse Animal.',
    },
    {
      id: 'emitirSom',
      signature: 'emitirSom(): string',
      kind: 'metodo',
      expectedClass: 'Animal',
      reasonCommon:
        'emitirSom() define o contrato polimórfico em Animal; cada subclasse pode especializar o som emitido.',
    },
    {
      id: 'raca',
      signature: 'raca: string',
      kind: 'atributo',
      expectedClass: 'Cachorro',
      reasonSpecific:
        'No contexto deste cadastro do PetShop, raca especializa os cães (ex.: Labrador, Poodle).',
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
      reasonSpecific:
        'Voar é comportamento específico de Papagaio — jamais deve ser atribuído a Cachorro ou Gato!',
    },
  ],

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
        'Deve ser PRIVADO (-): dados pessoais sensíveis ficam protegidos e só são expostos via método seguro.',
    },
    {
      id: 'energiaBase',
      owner: 'Animal',
      member: 'energiaBase: number',
      context: 'Nível interno de energia usado pelas subclasses ao brincar ou voar.',
      expectedVisibility: 'protected',
      bugScenario:
        'Subclasses (Cachorro/Papagaio) precisam ajustar energia, mas código externo não pode zerá-la.',
      explanation:
        'Deve ser PROTEGIDO (#): impede alteração externa direta, mas permite que as subclasses de Animal acessem o valor.',
    },
    {
      id: 'emitirSom_vis',
      owner: 'Animal',
      member: 'emitirSom(): string',
      context: 'Método usado pela recepção para identificar o comportamento do pet.',
      expectedVisibility: 'public',
      bugScenario: 'Sistema de atendimento chama `animal.emitirSom()` durante o check-in.',
      explanation:
        'Deve ser PÚBLICO (+): faz parte da interface pública polimórfica que outros módulos invocam.',
    },
    {
      id: 'registrarVacina',
      owner: 'Animal',
      member: 'registrarVacina(vacina): boolean',
      context: 'Método seguro que valida a data/lote antes de salvar no histórico médico.',
      expectedVisibility: 'public',
      bugScenario:
        'Veterinário chama `animal.registrarVacina("Antirrábica")` pela tela de consulta.',
      explanation:
        'Deve ser PÚBLICO (+): é a porta de entrada controlada que protege o atributo privado historicoMedico.',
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
      prompt:
        'Como substituir as verificações `if (pet.tipo === ...)` para que novos animais possam ser adicionados sem alterar `processarAtendimento`?',
      options: [
        {
          id: 'switch_tipo',
          label: 'Trocar os if/else por um switch(pet.tipo) com um case para cada animal.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Um switch(pet.tipo) continua acoplado a strings mágicas e exige modificar essa função toda vez que surgir uma nova espécie. Em POO, usamos polimorfismo!',
          previewSnippet: `  // Ainda acoplado a strings mágicas:\n  switch (pet.tipo) { case "cachorro": ... }`,
        },
        {
          id: 'polimorfismo_ok',
          label:
            'Usar Polimorfismo: invocar `animal.emitirSom()` e `animal.realizarCuidado()` diretamente em cada instância.',
          correct: true,
          feedback:
            'Excelente! Com polimorfismo, `processarAtendimento` trata qualquer `Animal` de forma uniforme e aberta à extensão.',
          previewSnippet: `function processarAtendimento(animais) {\n  for (const animal of animais) {\n    console.log(\`\${animal.obterNome()}: \${animal.emitirSom()}\`);\n    animal.realizarCuidado();\n  }\n}`,
        },
        {
          id: 'funcoes_copiadas',
          label:
            'Criar três funções separadas (atenderCachorro, atenderGato, atenderPapagaio) copiando o laço for.',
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
      prompt:
        'A checagem `if (!pet.nome || pet.peso <= 0)` e `pet.historico.push(...)` está repetida 3 vezes. Qual a melhor refatoração?',
      options: [
        {
          id: 'duplicar_subclasses',
          label:
            'Copiar a validação de peso e nome dentro de Cachorro, Gato e Papagaio separadamente.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Se a regra é igual para todos os animais, copiá-la nas subclasses gera duplicação. Centralize o que é comum na classe base Animal!',
          previewSnippet: `  // Validação repetida nas 3 subclasses...`,
        },
        {
          id: 'centralizar_base',
          label:
            'Centralizar a validação no construtor/setter da classe base `Animal` e usar o método encapsulado `registrarCuidado()`.',
          correct: true,
          feedback:
            'Perfeito! Regra definida uma única vez em `Animal` (DRY) e histórico protegido por encapsulamento.',
          previewSnippet: `class Animal {\n  #historico = [];\n  constructor(nome, peso) {\n    if (!nome || peso <= 0) throw new Error("Dados inválidos");\n    this.nome = nome;\n    this.peso = peso;\n  }\n  registrarCuidado(item) { this.#historico.push(item); }\n}`,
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
          label:
            'Instanciar subclasses reais (`new Cachorro(...)`, `new Gato(...)`, `new Papagaio(...)`) em um array polimórfico.',
          correct: true,
          feedback:
            'Muito bem! Cada objeto agora nasce com sua própria classe, estado encapsulado e comportamento polimórfico.',
          previewSnippet: `const filaPetShop = [\n  new Cachorro("Thor", 14, "Labrador"),\n  new Gato("Luna", 4.2, "Siamês"),\n  new Papagaio("Loro", 0.45, 38),\n];\nprocessarAtendimento(filaPetShop);`,
        },
        {
          id: 'flags_booleanas',
          label:
            'Continuar com objetos literais e adicionar flags como `{ ehCachorro: true, podeVoar: false }`.',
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

// =============================================================================
// FASE 2: "O Labirinto dos Pagamentos" (Abstração, Contratos, Polimorfismo & Composição)
// =============================================================================
export const PHASE_2_DATA = {
  id: 'fase_2_pagamentos',
  number: 2,
  shortTitle: 'Fase 2: Pagamentos',
  title: 'Fase 2: O Labirinto dos Pagamentos',
  clientName: 'TechNova E-commerce',
  summary:
    'A loja TechNova E-commerce não consegue adicionar novos meios de pagamento sem quebrar o checkout! Sua missão na Fase 2 é aplicar Abstração (contrato base MetodoPagamento), Polimorfismo real, Encapsulamento financeiro (PCI) e Composição no Carrinho de Compras.',
  victoryLead:
    'Incrível! O checkout da TechNova agora processa Pix, Cartão e Boleto de forma polimórfica, segura e extensível — pronto para receber novos meios de pagamento sem alterar o carrinho!',
  victoryConcepts: [
    'Abstração & Contrato (MetodoPagamento)',
    'Polimorfismo Real (processar)',
    'Encapsulamento Financeiro (CVV / Pix)',
    'Composição ("TEM-UM") vs Herança',
  ],
  cheatsheet: [
    {
      term: 'Abstração',
      desc: 'Define um contrato comum (MetodoPagamento) ocultando detalhes específicos de cada meio.',
    },
    {
      term: 'Composição ("TEM-UM")',
      desc: 'CarrinhoDeCompras USA um MetodoPagamento em vez de herdar dele.',
    },
    {
      term: 'Polimorfismo',
      desc: 'O checkout chama metodo.processar(valor) sem precisar saber se é Pix, Cartão ou Boleto.',
    },
    {
      term: 'Segurança PCI',
      desc: 'CVV, número do cartão e chave Pix ficam privados (-) com acesso controlado.',
    },
  ],
  umlConfig: {
    baseName: 'MetodoPagamento',
    baseStereotype: '«abstract»',
    subNames: ['PagamentoPix', 'PagamentoCartao', 'PagamentoBoleto'],
    subRelation: 'extends MetodoPagamento',
    encapAdditions: {
      base: [
        { id: 'taxaBase', kind: 'attr', text: 'taxaBase: number' },
        { id: 'obterResumoSeguro', kind: 'method', text: 'obterResumoSeguro(): string' },
      ],
    },
  },
  stageCopy: {
    s1Title: 'Etapa 1: Abstração, Contratos e Composição',
    s1Desc:
      'Separe o contrato abstrato (MetodoPagamento), suas implementações concretas e as entidades que apenas USAM pagamentos por Composição (não devem herdar de MetodoPagamento).',
    s1RoleLabels: {
      base: 'Classe Abstrata Base',
      subclass: 'Implementa MetodoPagamento',
      external: 'Usa por Composição / Externa',
    },
    s1BaseEntityName: 'MetodoPagamento',
    s2Title: 'Etapa 2: Polimorfismo e Especialização Financeira',
    s2Desc:
      'Distribua atributos e métodos comuns no contrato abstrato MetodoPagamento e os comportamentos específicos em PagamentoPix, PagamentoCartao e PagamentoBoleto.',
    s3Title: 'Etapa 3: Blindagem Financeira (Encapsulamento PCI)',
    s3Desc:
      'Defina a visibilidade (+ Público, # Protegido, - Privado) para proteger dados de cartão e chaves Pix contra vazamentos e fraudes sem travar o checkout.',
    s3Button: 'Simular Tentativa de Fraude e Validar',
    s4Title: 'Etapa 4: Refatoração com Polimorfismo e Composição',
    s4Desc:
      'Elimine o acoplamento do checkout legado da TechNova usando polimorfismo, composição e validação centralizada.',
  },

  meetingSteps: [
    {
      speaker: 'Carlos (Tech Lead — ByteCraft)',
      role: 'Mentor',
      avatar: '👨‍💻',
      text: 'Parabéns pela entrega do PetShop! Você subiu de nível na ByteCraft. Nosso novo cliente é a TechNova E-commerce, e o problema aqui é ainda mais estratégico: Abstração e Polimorfismo em pagamentos.',
      highlight:
        'Novo desafio: modelar contratos abstratos sem acoplar o carrinho a um tipo fixo de pagamento.',
    },
    {
      speaker: 'Marcos (Gerente de Operações — TechNova)',
      role: 'Cliente',
      avatar: '💳',
      text: 'Toda vez que lançamos um meio de pagamento novo — Pix, Cartão ou Boleto — o checkout inteiro quebra! Pior: ontem um script de analytics leu o CVV e o número completo do cartão de clientes porque estavam públicos!',
      highlight:
        'Falhas críticas: código preso em if/else por tipo, herança indevida no Carrinho e dados financeiros expostos.',
    },
    {
      speaker: 'Carlos (Tech Lead — ByteCraft)',
      role: 'Mentor',
      avatar: '👨‍💻',
      text: 'Vamos criar a classe abstrata MetodoPagamento com o contrato processar(valor), especializar Pix, Cartão e Boleto, blindar dados PCI e fazer o Carrinho usar Composição! Vá à Estação de Trabalho quando estiver pronto(a).',
      highlight:
        'Lembrete: CarrinhoDeCompras "USA" um MetodoPagamento (Composição), ele NÃO "É-UM" MetodoPagamento!',
    },
  ],

  hintsByStage: {
    reuniao_chefe: [
      {
        level: 1,
        title: 'Dica 1 — Contexto da Fase 2',
        text: 'Conclua o briefing com Carlos e Marcos na Sala de Reunião para desbloquear o Terminal de POO da Fase 2.',
      },
      {
        level: 2,
        title: 'Dica 2 — Foco da Fase 2',
        text: 'Nesta fase o destaque é diferenciar Herança ("É-UM") de Composição ("TEM-UM" / "USA-UM") e usar classes abstratas.',
      },
    ],
    heranca_classes: [
      {
        level: 1,
        title: 'Dica 1 — Qual é o contrato abstrato?',
        text: 'MetodoPagamento representa o contrato geral para qualquer forma de pagamento da loja.',
      },
      {
        level: 2,
        title: 'Dica 2 — Herança vs Composição',
        text: 'Pergunte: "CarrinhoDeCompras É um MetodoPagamento?" Não! Ele apenas utiliza um MetodoPagamento para cobrar.',
      },
      {
        level: 3,
        title: 'Dica 3 — Mapeamento completo',
        text: 'MetodoPagamento = Base Abstrata; PagamentoPix, PagamentoCartao e PagamentoBoleto = Subclasses; CarrinhoDeCompras e Cliente = Externas (não herdam).',
      },
    ],
    atributos_metodos: [
      {
        level: 1,
        title: 'Dica 1 — O que vai no contrato abstrato?',
        text: 'Todo pagamento possui valor, precisa validarValor() e implementa o contrato polimórfico processar(valor).',
      },
      {
        level: 2,
        title: 'Dica 2 — Regras específicas por meio',
        text: 'Pix tem chavePix e gerarQrCode(); Cartão tem parcelas, autorizarOperadora() e estornarParcela(); Boleto tem linhaDigitavel e calcularVencimento().',
      },
      {
        level: 3,
        title: 'Dica 3 — Evite poluir a classe base',
        text: 'Jamais coloque parcelas ou linhaDigitavel na classe base MetodoPagamento, pois Pix não usa parcelas nem linha digitável.',
      },
    ],
    encapsulamento: [
      {
        level: 1,
        title: 'Dica 1 — Dados ultrassensíveis (Privado -)',
        text: 'cvv, numeroCartao e chavePix nunca devem ser alterados ou lidos diretamente de fora da classe.',
      },
      {
        level: 2,
        title: 'Dica 2 — Compartilhado só com subclasses (Protegido #)',
        text: 'taxaBase é usada pelas subclasses (Cartão, Boleto, Pix) para calcular o valor líquido, mas bloqueada para o resto do sistema.',
      },
      {
        level: 3,
        title: 'Dica 3 — Interface pública do checkout (+)',
        text: 'processar(valor) e obterResumoSeguro() precisam ser públicos (+) para o CarrinhoDeCompras concluir a compra e gerar o recibo.',
      },
    ],
    refatoracao: [
      {
        level: 1,
        title: 'Dica 1 — Polimorfismo no Checkout',
        text: 'O checkout deve receber qualquer MetodoPagamento e apenas chamar metodo.processar(total), sem if/else testando string.',
      },
      {
        level: 2,
        title: 'Dica 2 — Composição no Carrinho',
        text: 'Em vez de Carrinho extends PagamentoCartao, o Carrinho recebe o MetodoPagamento por parâmetro/composição.',
      },
      {
        level: 3,
        title: 'Dica 3 — Template Method / Validação única',
        text: 'Centralize a checagem `if (valor <= 0)` uma única vez na classe base MetodoPagamento.',
      },
    ],
  },

  stage1Entities: [
    {
      id: 'MetodoPagamento',
      label: 'MetodoPagamento',
      hint: 'Contrato abstrato comum a todas as formas de pagamento.',
      expectedRole: 'base',
    },
    {
      id: 'PagamentoPix',
      label: 'PagamentoPix',
      hint: 'Pagamento instantâneo via QR Code / chave Pix.',
      expectedRole: 'subclass',
    },
    {
      id: 'PagamentoCartao',
      label: 'PagamentoCartao',
      hint: 'Pagamento via crédito/débito com operadora.',
      expectedRole: 'subclass',
    },
    {
      id: 'PagamentoBoleto',
      label: 'PagamentoBoleto',
      hint: 'Pagamento via boleto bancário com vencimento.',
      expectedRole: 'subclass',
    },
    {
      id: 'CarrinhoDeCompras',
      label: 'CarrinhoDeCompras',
      hint: 'Agrupa os itens do pedido e chama um método de pagamento.',
      expectedRole: 'external',
    },
    {
      id: 'Cliente',
      label: 'Cliente',
      hint: 'Comprador cadastrado na loja TechNova.',
      expectedRole: 'external',
    },
  ],

  stage2Classes: [
    {
      id: 'MetodoPagamento',
      label: 'MetodoPagamento (Abstrata)',
      subtitle: 'Contrato base de pagamento',
    },
    { id: 'PagamentoPix', label: 'PagamentoPix', subtitle: 'extends MetodoPagamento' },
    { id: 'PagamentoCartao', label: 'PagamentoCartao', subtitle: 'extends MetodoPagamento' },
    { id: 'PagamentoBoleto', label: 'PagamentoBoleto', subtitle: 'extends MetodoPagamento' },
  ],

  stage2Members: [
    {
      id: 'valor',
      signature: 'valor: number',
      kind: 'atributo',
      expectedClass: 'MetodoPagamento',
      reasonCommon:
        'Todo pagamento possui um valor monetário. Fica na classe abstrata MetodoPagamento.',
    },
    {
      id: 'processar',
      signature: 'processar(valor): Recibo',
      kind: 'metodo',
      expectedClass: 'MetodoPagamento',
      reasonCommon:
        'processar() é o contrato polimórfico central que todas as subclasses implementam!',
    },
    {
      id: 'validarValor',
      signature: 'validarValor(): boolean',
      kind: 'metodo',
      expectedClass: 'MetodoPagamento',
      reasonCommon:
        'Validar que o valor é positivo vale para todos os meios de pagamento — evita duplicação.',
    },
    {
      id: 'chavePix',
      signature: 'chavePix: string',
      kind: 'atributo',
      expectedClass: 'PagamentoPix',
      reasonSpecific: 'Apenas PagamentoPix utiliza chavePix (CPF, e-mail ou chave aleatória).',
    },
    {
      id: 'gerarQrCode',
      signature: 'gerarQrCode(): string',
      kind: 'metodo',
      expectedClass: 'PagamentoPix',
      reasonSpecific: 'Gerar QR Code instantâneo é específico de PagamentoPix.',
    },
    {
      id: 'parcelas',
      signature: 'parcelas: number',
      kind: 'atributo',
      expectedClass: 'PagamentoCartao',
      reasonSpecific: 'Parcelamento pertence à especialização PagamentoCartao.',
    },
    {
      id: 'autorizarOperadora',
      signature: 'autorizarOperadora(): boolean',
      kind: 'metodo',
      expectedClass: 'PagamentoCartao',
      reasonSpecific:
        'Comunicação de autorização com bandeira/operadora é exclusiva de PagamentoCartao.',
    },
    {
      id: 'estornarParcela',
      signature: 'estornarParcela(): void',
      kind: 'metodo',
      expectedClass: 'PagamentoCartao',
      reasonSpecific: 'Estorno parcelado na fatura é comportamento específico de PagamentoCartao.',
    },
    {
      id: 'linhaDigitavel',
      signature: 'linhaDigitavel: string',
      kind: 'atributo',
      expectedClass: 'PagamentoBoleto',
      reasonSpecific: 'A linha digitável (código de barras) existe apenas em PagamentoBoleto.',
    },
    {
      id: 'calcularVencimento',
      signature: 'calcularVencimento(): Date',
      kind: 'metodo',
      expectedClass: 'PagamentoBoleto',
      reasonSpecific: 'Prazo de compensação/vencimento de boleto é específico de PagamentoBoleto.',
    },
  ],

  stage3Members: [
    {
      id: 'cvv',
      owner: 'PagamentoCartao',
      member: 'cvv: string',
      context: 'Código de segurança de 3 dígitos do cartão (norma PCI-DSS).',
      expectedVisibility: 'private',
      bugScenario: 'Script de analytics tenta ler `pagamento.cvv` para enviar em log.',
      explanation:
        'Deve ser PRIVADO (-): dados de segurança do cartão nunca podem ser acessados externamente.',
    },
    {
      id: 'numeroCartao',
      owner: 'PagamentoCartao',
      member: 'numeroCartao: string',
      context: 'Número completo de 16 dígitos do cartão do cliente.',
      expectedVisibility: 'private',
      bugScenario: 'Tela de comprovante tenta ler `pagamento.numeroCartao` sem mascaramento.',
      explanation:
        'Deve ser PRIVADO (-): apenas os últimos 4 dígitos devem ser expostos via método seguro.',
    },
    {
      id: 'taxaBase',
      owner: 'MetodoPagamento',
      member: 'taxaBase: number',
      context: 'Percentual base de tarifa usado pelas subclasses ao calcular o líquido.',
      expectedVisibility: 'protected',
      bugScenario:
        'Subclasses precisam consultar `this.taxaBase`, mas scripts externos não podem zerá-la.',
      explanation:
        'Deve ser PROTEGIDO (#): visível para a hierarquia de MetodoPagamento, invisível ao código externo.',
    },
    {
      id: 'processar_vis',
      owner: 'MetodoPagamento',
      member: 'processar(valor): Recibo',
      context: 'Método principal chamado pelo CarrinhoDeCompras no checkout.',
      expectedVisibility: 'public',
      bugScenario: 'Carrinho chama `metodoPagamento.processar(total)` ao finalizar pedido.',
      explanation: 'Deve ser PÚBLICO (+): é o ponto de entrada polimórfico do checkout.',
    },
    {
      id: 'chavePix_vis',
      owner: 'PagamentoPix',
      member: 'chavePix: string',
      context: 'Chave de destino financeiro da loja TechNova.',
      expectedVisibility: 'private',
      bugScenario: 'Bug externo tenta trocar `pix.chavePix = "conta-fraudulenta"` em runtime.',
      explanation: 'Deve ser PRIVADO (-): evita adulteração do destino da transferência Pix.',
    },
    {
      id: 'obterResumoSeguro',
      owner: 'MetodoPagamento',
      member: 'obterResumoSeguro(): string',
      context: 'Retorna resumo mascarado ("Cartão •••• 4321") para a nota do cliente.',
      expectedVisibility: 'public',
      bugScenario:
        'Tela de confirmação chama `pagamento.obterResumoSeguro()` para exibir o recibo.',
      explanation:
        'Deve ser PÚBLICO (+): entrega informação segura para a interface sem expor atributos privados.',
    },
  ],

  stage4LegacyCode: `// CHECKOUT LEGADO ACOPLADO (TECHNOVA E-COMMERCE)
class CarrinhoDeCompras extends PagamentoCartao { // HERANÇA INDEVIDA!
  finalizarCompra(tipo, valor) {
    if (tipo === "pix") {
      if (valor <= 0) throw Error("Valor inválido");
      return "QRCode Pix gerado para R$" + valor;
    } else if (tipo === "cartao") {
      if (valor <= 0) throw Error("Valor inválido");
      return "Cartão autorizado para R$" + valor;
    } else if (tipo === "boleto") {
      if (valor <= 0) throw Error("Valor inválido");
      return "Boleto emitido para R$" + valor;
    }
  }
}`,

  stage4Steps: [
    {
      id: 'polimorfismo_checkout',
      title: 'Decisão 1 — Desacoplar o checkout de tipos concretos',
      prompt:
        'Como eliminar o `if (tipo === "pix") / else if (tipo === "cartao")` ao finalizar a compra?',
      options: [
        {
          id: 'switch_pag',
          label: 'Substituir por switch(tipo) mantendo todos os meios dentro do CarrinhoDeCompras.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'O Carrinho continuaria dependendo de cada meio concreto. A cada novo pagamento (ex.: Carteira Digital), o Carrinho teria que ser reescrito.',
          previewSnippet: `  // Ainda acoplado no Carrinho:\n  switch (tipo) { case "pix": ... }`,
        },
        {
          id: 'polimorfismo_pag_ok',
          label:
            'Receber qualquer instância de `MetodoPagamento` e chamar `metodoPagamento.processar(this.total)` via Polimorfismo.',
          correct: true,
          feedback:
            'Perfeito! Agora o checkout depende apenas da abstração `MetodoPagamento`, aceitando Pix, Cartão, Boleto ou futuros meios sem alterações.',
          previewSnippet: `finalizarCompra(metodoPagamento) {\n  return metodoPagamento.processar(this.calcularTotal());\n}`,
        },
        {
          id: 'tres_carrinhos',
          label: 'Criar CarrinhoPix, CarrinhoCartao e CarrinhoBoleto duplicando a lógica de itens.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Criar uma subclasse de carrinho para cada forma de pagamento causa explosão de classes e código duplicado!',
          previewSnippet: `  // Explosão de classes: CarrinhoPix, CarrinhoCartao...`,
        },
      ],
    },
    {
      id: 'composicao_carrinho',
      title: 'Decisão 2 — Corrigir `class CarrinhoDeCompras extends PagamentoCartao`',
      prompt:
        'Por que `CarrinhoDeCompras extends PagamentoCartao` é um erro grave e como corrigi-lo?',
      options: [
        {
          id: 'herdar_metodo',
          label: 'Trocar para `class CarrinhoDeCompras extends MetodoPagamento`.',
          correct: false,
          errorCategory: 'heranca_especializacao',
          feedback:
            'Um CarrinhoDeCompras NÃO é um MetodoPagamento! Herança aqui quebra a relação "É-UM". Use Composição!',
          previewSnippet: `  // Ainda viola "É-UM": Carrinho não é um pagamento!`,
        },
        {
          id: 'composicao_ok',
          label:
            'Remover a herança e usar Composição: `CarrinhoDeCompras` possui/recebe um `MetodoPagamento` como colaborador.',
          correct: true,
          feedback:
            'Excelente! "Prefira Composição à Herança": CarrinhoDeCompras gerencia itens e delega a cobrança ao MetodoPagamento recebido.',
          previewSnippet: `class CarrinhoDeCompras {\n  #itens = [];\n  pagarCom(metodoPagamento) {\n    return metodoPagamento.processar(this.calcularTotal());\n  }\n}`,
        },
        {
          id: 'variaveis_globais',
          label: 'Transformar todos os dados do carrinho e do cartão em variáveis globais.',
          correct: false,
          errorCategory: 'encapsulamento_visibilidade',
          feedback:
            'Variáveis globais destroem o encapsulamento e causam colisões entre compras simultâneas!',
          previewSnippet: `  // Estado global inseguro...`,
        },
      ],
    },
    {
      id: 'validacao_abstrata',
      title: 'Decisão 3 — Eliminar validação `if (valor <= 0)` repetida',
      prompt: 'Onde deve ficar a validação de valor positivo para todos os pagamentos?',
      options: [
        {
          id: 'base_template_ok',
          label:
            'Centralizar `validarValor()` na classe abstrata `MetodoPagamento` antes de delegar à subclasse.',
          correct: true,
          feedback:
            'Muito bem! Regra única na superclasse abstrata garante consistência para Pix, Cartão, Boleto e qualquer futuro meio de pagamento.',
          previewSnippet: `class MetodoPagamento {\n  validarValor(valor) {\n    if (valor <= 0) throw new Error("Valor inválido");\n  }\n}`,
        },
        {
          id: 'copiar_nos_tres',
          label: 'Repetir `if (valor <= 0)` manualmente em Pix, Cartão e Boleto.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Repetir a mesma regra nas três subclasses viola DRY e abre brecha para esquecimentos em futuras subclasses.',
          previewSnippet: `  // Validação duplicada em cada subclasse...`,
        },
        {
          id: 'confiar_frontend',
          label: 'Remover a validação do objeto e confiar que ninguém passará valor negativo.',
          correct: false,
          errorCategory: 'encapsulamento_visibilidade',
          feedback:
            'Nunca confie cegamente em entradas externas — objetos bem encapsulados garantem suas próprias invariantes!',
          previewSnippet: `  // Sem proteção contra valores negativos!`,
        },
      ],
    },
  ],
};

// =============================================================================
// FASE 3: "A Crise na Clínica Vida+" (Coesão, Baixo Acoplamento, LGPD & SOLID)
// =============================================================================
export const PHASE_3_DATA = {
  id: 'fase_3_clinica',
  number: 3,
  shortTitle: 'Fase 3: Clínica Vida+',
  title: 'Fase 3: A Crise na Clínica Vida+',
  clientName: 'Clínica Médica Vida+',
  summary:
    'Desafio final na ByteCraft Solutions! A Clínica Médica Vida+ sofre com uma "God Class" (SistemaClinica) que faz agendamento, envia e-mails, grava no banco e expõe prontuários sigilosos. Aplique Coesão, Encapsulamento LGPD e Princípios SOLID (SRP, OCP, DIP)!',
  victoryLead:
    'PARABÉNS! Você desarmou a God Class da Clínica Vida+ com maestria em SOLID, LGPD e POO — e acaba de ser promovido(a) de Trainee para Engenheiro(a) de Software POO na ByteCraft Solutions!',
  victoryConcepts: [
    'SRP — Responsabilidade Única',
    'OCP — Aberto/Fechado com Polimorfismo',
    'DIP — Inversão de Dependência',
    'Encapsulamento Clínico & LGPD',
  ],
  cheatsheet: [
    {
      term: 'SRP (Responsabilidade Única)',
      desc: 'Cada classe tem um único motivo para mudar (Agenda, Notificador e Repositório separados).',
    },
    {
      term: 'OCP (Aberto/Fechado)',
      desc: 'Novos profissionais (ex.: Nutricionista) são adicionados sem editar o AgendaService.',
    },
    {
      term: 'DIP (Inversão de Dependência)',
      desc: 'AgendaService depende da abstração Notificador, não de um provedor fixo de SMTP.',
    },
    {
      term: 'Sigilo & LGPD',
      desc: 'Diagnósticos, dados sensíveis e tokens de assinatura ficam estritamente privados (-).',
    },
  ],
  umlConfig: {
    baseName: 'ProfissionalSaude',
    baseStereotype: '«abstract»',
    subNames: ['Medico', 'Enfermeiro', 'Fisioterapeuta'],
    subRelation: 'extends ProfissionalSaude',
    encapAdditions: {
      base: [
        { id: 'acessoNivelClinico', kind: 'attr', text: 'acessoNivelClinico: number' },
        { id: 'realizarAtendimento_vis', kind: 'method', text: 'realizarAtendimento(p)' },
      ],
    },
  },
  stageCopy: {
    s1Title: 'Etapa 1: Coesão, Hierarquia Clínica e SRP',
    s1Desc:
      'Separe a hierarquia de ProfissionalSaude dos serviços de infraestrutura (NotificadorEmail e AgendaRepository) respeitando o Princípio da Responsabilidade Única (SRP).',
    s1RoleLabels: {
      base: 'Classe Base',
      subclass: 'Subclasse de ProfissionalSaude',
      external: 'Serviço Independente (SRP)',
    },
    s1BaseEntityName: 'ProfissionalSaude',
    s2Title: 'Etapa 2: Alta Coesão — Atributos e Métodos Clínicos',
    s2Desc:
      'Atribua cada registro profissional e procedimento clínico à especialidade correta para manter alta coesão e polimorfismo.',
    s3Title: 'Etapa 3: Sigilo Médico e Encapsulamento LGPD',
    s3Desc:
      'Proteja prontuários, dados sensíveis de pacientes e assinaturas digitais com a visibilidade adequada (+ Público, # Protegido, - Privado).',
    s3Button: 'Executar Auditoria LGPD e Validar',
    s4Title: 'Etapa 4: Refatoração SOLID — Desmontando a God Class',
    s4Desc:
      'Refatore a classe monolítica `SistemaClinica` aplicando SRP, DIP e OCP com preview ao vivo.',
  },

  meetingSteps: [
    {
      speaker: 'Carlos (Tech Lead — ByteCraft)',
      role: 'Mentor',
      avatar: '👨‍💻',
      text: 'Chegamos ao nosso projeto final de graduação de Trainee! A Clínica Médica Vida+ tem um sistema crítico parado por causa de uma famosa armadilha de arquitetura: uma "God Class" de 2.000 linhas.',
      highlight:
        'Desafio final: aplicar Coesão, Baixo Acoplamento e Princípios SOLID (SRP, OCP, DIP).',
    },
    {
      speaker: 'Dra. Beatriz (Diretora Clínica — Vida+)',
      role: 'Cliente',
      avatar: '🩺',
      text: 'Quando o TI muda o servidor de e-mail, o agendamento de consultas cai! Quando contratamos fisioterapeutas, precisamos mexer na mesma classe gigante — e uma auditoria LGPD apontou prontuários médicos acessíveis publicamente!',
      highlight:
        'Sintomas clássicos: violação de SRP, alto acoplamento (sem DIP), falta de OCP e quebra de encapsulamento.',
    },
    {
      speaker: 'Carlos (Tech Lead — ByteCraft)',
      role: 'Mentor',
      avatar: '👨‍💻',
      text: 'Hora de mostrar tudo o que você aprendeu na ByteCraft: modele ProfissionalSaude e suas especialidades, separe os serviços de infraestrutura, blinde o prontuário conforme a LGPD e desmonte a God Class com SOLID!',
      highlight: 'Siga para a Estação de Trabalho e complete as 4 etapas da Fase 3!',
    },
  ],

  hintsByStage: {
    reuniao_chefe: [
      {
        level: 1,
        title: 'Dica 1 — O que é uma God Class?',
        text: 'Uma God Class concentra responsabilidades demais (negócio, e-mail, banco de dados) numa única classe difícil de manter.',
      },
      {
        level: 2,
        title: 'Dica 2 — Meta da Fase 3',
        text: 'Conclua a reunião com Dra. Beatriz e siga ao Terminal para aplicar SRP, OCP, DIP e encapsulamento LGPD.',
      },
    ],
    heranca_classes: [
      {
        level: 1,
        title: 'Dica 1 — Separação por Responsabilidade (SRP)',
        text: 'Apenas pessoas que exercem atendimento clínico herdam de ProfissionalSaude. Serviços técnicos ficam separados!',
      },
      {
        level: 2,
        title: 'Dica 2 — Serviços de infraestrutura',
        text: 'NotificadorEmail e AgendaRepository são colaboradores independentes usados por composição/injeção, NÃO subclasses de ProfissionalSaude.',
      },
      {
        level: 3,
        title: 'Dica 3 — Estrutura esperada',
        text: 'ProfissionalSaude = Classe Base; Medico, Enfermeiro e Fisioterapeuta = Subclasses; NotificadorEmail e AgendaRepository = Serviços Independentes.',
      },
    ],
    atributos_metodos: [
      {
        level: 1,
        title: 'Dica 1 — Comum a todo profissional de saúde',
        text: 'Todos têm nomeCompleto, registroConselho e implementam realizarAtendimento(paciente).',
      },
      {
        level: 2,
        title: 'Dica 2 — Conselhos e atos exclusivos',
        text: 'CRM, prescreverReceita() e solicitarExame() são de Medico; COREN e realizarTriagem() são de Enfermeiro; CREFITO e definirPlanoReabilitacao() são de Fisioterapeuta.',
      },
      {
        level: 3,
        title: 'Dica 3 — Alta Coesão',
        text: 'Nunca misture prescreverReceita() na classe base ou em Enfermeiro — cada classe deve conter apenas o que lhe compete.',
      },
    ],
    encapsulamento: [
      {
        level: 1,
        title: 'Dica 1 — Sigilo absoluto (Privado -)',
        text: 'diagnosticoSigiloso, dadosSensiveisLgpd e tokenAssinaturaDigital devem ser estritamente privados (-).',
      },
      {
        level: 2,
        title: 'Dica 2 — Nível de acesso na hierarquia (Protegido #)',
        text: 'acessoNivelClinico é usado pelas subclasses (Medico, Enfermeiro, Fisioterapeuta), mas fechado para o exterior.',
      },
      {
        level: 3,
        title: 'Dica 3 — Operações de fachada (Público +)',
        text: 'realizarAtendimento(p) e agendarConsulta(p, prof) são a interface pública segura do sistema.',
      },
    ],
    refatoracao: [
      {
        level: 1,
        title: 'Dica 1 — SRP na prática',
        text: 'Divida SistemaClinica em classes especializadas: AgendaService, Prontuario e Notificador.',
      },
      {
        level: 2,
        title: 'Dica 2 — DIP (Injeção de Dependência)',
        text: 'Receba o notificador no construtor do AgendaService para poder trocar Email por SMS/WhatsApp sem alterar o agendador.',
      },
      {
        level: 3,
        title: 'Dica 3 — OCP com Polimorfismo',
        text: 'Ao depender da abstração ProfissionalSaude, basta criar `class Nutricionista extends ProfissionalSaude` sem mexer no AgendaService.',
      },
    ],
  },

  stage1Entities: [
    {
      id: 'ProfissionalSaude',
      label: 'ProfissionalSaude',
      hint: 'Conceito base de todos os profissionais que atendem pacientes.',
      expectedRole: 'base',
    },
    {
      id: 'Medico',
      label: 'Medico',
      hint: 'Especialista com CRM responsável por diagnósticos e prescrições.',
      expectedRole: 'subclass',
    },
    {
      id: 'Enfermeiro',
      label: 'Enfermeiro',
      hint: 'Especialista com COREN responsável por triagem e cuidados.',
      expectedRole: 'subclass',
    },
    {
      id: 'Fisioterapeuta',
      label: 'Fisioterapeuta',
      hint: 'Especialista com CREFITO focado em reabilitação.',
      expectedRole: 'subclass',
    },
    {
      id: 'NotificadorEmail',
      label: 'NotificadorEmail',
      hint: 'Serviço técnico que envia confirmações de consulta por e-mail.',
      expectedRole: 'external',
    },
    {
      id: 'AgendaRepository',
      label: 'AgendaRepository',
      hint: 'Camada de persistência responsável por salvar consultas no banco.',
      expectedRole: 'external',
    },
  ],

  stage2Classes: [
    {
      id: 'ProfissionalSaude',
      label: 'ProfissionalSaude (Base)',
      subtitle: 'Contrato clínico comum',
    },
    { id: 'Medico', label: 'Medico', subtitle: 'extends ProfissionalSaude' },
    { id: 'Enfermeiro', label: 'Enfermeiro', subtitle: 'extends ProfissionalSaude' },
    { id: 'Fisioterapeuta', label: 'Fisioterapeuta', subtitle: 'extends ProfissionalSaude' },
  ],

  stage2Members: [
    {
      id: 'nomeCompleto',
      signature: 'nomeCompleto: string',
      kind: 'atributo',
      expectedClass: 'ProfissionalSaude',
      reasonCommon: 'Todo profissional de saúde possui nomeCompleto — centralizado na classe base.',
    },
    {
      id: 'registroConselho',
      signature: 'registroConselho: string',
      kind: 'atributo',
      expectedClass: 'ProfissionalSaude',
      reasonCommon:
        'Todo profissional habilitado possui um registro de conselho de classe (base comum).',
    },
    {
      id: 'realizarAtendimento',
      signature: 'realizarAtendimento(p): void',
      kind: 'metodo',
      expectedClass: 'ProfissionalSaude',
      reasonCommon:
        'Contrato polimórfico central: cada especialidade executa o atendimento à sua maneira!',
    },
    {
      id: 'crm',
      signature: 'crm: string',
      kind: 'atributo',
      expectedClass: 'Medico',
      reasonSpecific: 'CRM (Conselho Regional de Medicina) é atributo específico de Medico.',
    },
    {
      id: 'prescreverReceita',
      signature: 'prescreverReceita(): Receita',
      kind: 'metodo',
      expectedClass: 'Medico',
      reasonSpecific: 'Prescrição de receita médica é atribuição exclusiva da subclasse Medico.',
    },
    {
      id: 'solicitarExame',
      signature: 'solicitarExame(): void',
      kind: 'metodo',
      expectedClass: 'Medico',
      reasonSpecific: 'Solicitação de exames diagnósticos especializa a classe Medico.',
    },
    {
      id: 'coren',
      signature: 'coren: string',
      kind: 'atributo',
      expectedClass: 'Enfermeiro',
      reasonSpecific: 'COREN (Conselho Regional de Enfermagem) pertence à classe Enfermeiro.',
    },
    {
      id: 'realizarTriagem',
      signature: 'realizarTriagem(): NivelRisco',
      kind: 'metodo',
      expectedClass: 'Enfermeiro',
      reasonSpecific: 'Classificação de risco / triagem é especialidade de Enfermeiro.',
    },
    {
      id: 'crefito',
      signature: 'crefito: string',
      kind: 'atributo',
      expectedClass: 'Fisioterapeuta',
      reasonSpecific: 'CREFITO é o registro específico da classe Fisioterapeuta.',
    },
    {
      id: 'definirPlanoReabilitacao',
      signature: 'definirPlanoReabilitacao(): void',
      kind: 'metodo',
      expectedClass: 'Fisioterapeuta',
      reasonSpecific:
        'Elaborar plano de reabilitação motora é comportamento exclusivo de Fisioterapeuta.',
    },
  ],

  stage3Members: [
    {
      id: 'diagnosticoSigiloso',
      owner: 'Prontuario',
      member: 'diagnosticoSigiloso: string',
      context: 'Laudo clínico protegido por sigilo médico.',
      expectedVisibility: 'private',
      bugScenario: 'Módulo de marketing tenta ler `prontuario.diagnosticoSigiloso` diretamente.',
      explanation:
        'Deve ser PRIVADO (-): sigilo médico absoluto; acesso apenas via método autenticado com auditoria.',
    },
    {
      id: 'dadosSensiveisLgpd',
      owner: 'Paciente',
      member: 'dadosSensiveisLgpd: DadosSaude',
      context: 'Alergias, tipo sanguíneo e histórico genético (LGPD).',
      expectedVisibility: 'private',
      bugScenario:
        'Exportador genérico tenta serializar `paciente.dadosSensiveisLgpd` sem consentimento.',
      explanation: 'Deve ser PRIVADO (-): protege dados sensíveis conforme a LGPD.',
    },
    {
      id: 'acessoNivelClinico',
      owner: 'ProfissionalSaude',
      member: 'acessoNivelClinico: number',
      context: 'Nível interno de permissão clínica usado pelas especialidades derivadas.',
      expectedVisibility: 'protected',
      bugScenario:
        'Subclasses (Medico/Enfermeiro) verificam `this.acessoNivelClinico`, mas recepção externa não pode alterá-lo.',
      explanation:
        'Deve ser PROTEGIDO (#): acessível apenas à classe ProfissionalSaude e suas subclasses.',
    },
    {
      id: 'realizarAtendimento_vis',
      owner: 'ProfissionalSaude',
      member: 'realizarAtendimento(p): void',
      context: 'Operação polimórfica acionada pelo serviço de atendimento.',
      expectedVisibility: 'public',
      bugScenario:
        'AgendaService invoca `profissional.realizarAtendimento(paciente)` na hora da consulta.',
      explanation:
        'Deve ser PÚBLICO (+): interface pública essencial para o polimorfismo do sistema.',
    },
    {
      id: 'agendarConsulta',
      owner: 'AgendaService',
      member: 'agendarConsulta(p, prof): Consulta',
      context: 'Fachada pública que valida conflito de horário antes de gravar.',
      expectedVisibility: 'public',
      bugScenario: 'Portal do paciente chama `agenda.agendarConsulta(paciente, medico)`.',
      explanation: 'Deve ser PÚBLICO (+): é o contrato seguro de entrada para novos agendamentos.',
    },
    {
      id: 'tokenAssinaturaDigital',
      owner: 'Prontuario',
      member: 'tokenAssinaturaDigital: string',
      context: 'Chave criptográfica da assinatura digital do profissional.',
      expectedVisibility: 'private',
      bugScenario: 'Plugin de terceiros tenta sobrescrever `prontuario.tokenAssinaturaDigital`.',
      explanation: 'Deve ser PRIVADO (-): impede falsificação de receitas e laudos médicos.',
    },
  ],

  stage4LegacyCode: `// GOD CLASS LEGADA (CLÍNICA MÉDICA VIDA+)
class SistemaClinica {
  executarTudo(tipoProf, paciente, emailDestino, sqlConn) {
    // 1. Persiste direto no banco aqui dentro
    sqlConn.exec("INSERT INTO consultas ...");
    // 2. Acoplado a SMTP concreto
    const smtp = new SmtpEmailClient("smtp.clinica.local");
    smtp.enviar(emailDestino, "Consulta marcada");
    // 3. Regras de atendimento presas em if/else
    if (tipoProf === "medico") { /* receita */ }
    else if (tipoProf === "enfermeiro") { /* triagem */ }
    else if (tipoProf === "fisioterapeuta") { /* reabilitação */ }
  }
}`,

  stage4Steps: [
    {
      id: 'solid_srp',
      title: 'Decisão 1 — Aplicar SRP (Princípio da Responsabilidade Única)',
      prompt:
        'Como desmontar a God Class `SistemaClinica` que mistura agendamento, banco de dados e envio de e-mail?',
      options: [
        {
          id: 'manter_god',
          label:
            'Manter tudo em SistemaClinica e apenas adicionar comentários dividindo as seções.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Comentários não reduzem acoplamento! A classe continua tendo múltiplos motivos para mudar, violando o SRP.',
          previewSnippet: `  // Ainda uma God Class monolítica...`,
        },
        {
          id: 'srp_ok',
          label:
            'Separar em classes coesas: `AgendaService` (regras), `AgendaRepository` (persistência) e `Notificador` (mensagens).',
          correct: true,
          feedback:
            'Excelente! Cada classe passa a ter uma única responsabilidade clara, facilitando testes e manutenção (SRP).',
          previewSnippet: `class AgendaService {\n  constructor(repository, notificador) {\n    this.repository = repository;\n    this.notificador = notificador;\n  }\n}`,
        },
        {
          id: 'heranca_multipla',
          label:
            'Fazer `AgendaService extends AgendaRepository` e também herdar de `SmtpEmailClient`.',
          correct: false,
          errorCategory: 'heranca_especializacao',
          feedback:
            'Agendamento NÃO É um banco de dados nem um servidor SMTP! Use Composição e responsabilidades separadas.',
          previewSnippet: `  // Herança indevida entre camadas técnicas...`,
        },
      ],
    },
    {
      id: 'solid_dip',
      title: 'Decisão 2 — Aplicar DIP (Inversão de Dependência) na notificação',
      prompt:
        'A Clínica quer alternar entre E-mail, SMS e WhatsApp sem quebrar o agendamento. Como resolver `new SmtpEmailClient()` fixo?',
      options: [
        {
          id: 'dip_ok',
          label:
            'Injetar a abstração `notificador` no construtor de `AgendaService` e chamar `this.notificador.enviar(...)`.',
          correct: true,
          feedback:
            'Perfeito! Com Inversão de Dependência (DIP), `AgendaService` não conhece detalhes de SMTP, SMS ou WhatsApp — apenas o contrato `enviar()`.',
          previewSnippet: `  agendar(paciente, profissional) {\n    this.repository.salvar({ paciente, profissional });\n    this.notificador.enviar(paciente, "Consulta confirmada");\n  }`,
        },
        {
          id: 'if_canal',
          label:
            'Instanciar `new SmtpEmailClient()`, `new SmsClient()` e `new WhatsAppClient()` dentro de um if/else no agendamento.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Isso mantém alto acoplamento com todos os provedores concretos dentro da regra de negócio (viola DIP e OCP)!',
          previewSnippet: `  // Alto acoplamento com 3 clientes concretos...`,
        },
        {
          id: 'remover_notif',
          label: 'Remover todas as notificações do sistema para evitar erros.',
          correct: false,
          errorCategory: 'outro',
          feedback:
            'Refatoração preserva as funcionalidades de negócio melhorando o design — não remove requisitos do cliente!',
          previewSnippet: `  // Requisito do cliente removido...`,
        },
      ],
    },
    {
      id: 'solid_ocp',
      title: 'Decisão 3 — Aplicar OCP (Aberto/Fechado) para novas especialidades',
      prompt:
        'No mês que vem a Clínica contratará Nutricionistas. Como permitir isso sem editar o método de atendimento?',
      options: [
        {
          id: 'ocp_ok',
          label:
            'Receber `profissional: ProfissionalSaude` e chamar `profissional.realizarAtendimento(paciente)` polimorficamente.',
          correct: true,
          feedback:
            'Brilhante! O sistema fica aberto para extensão (`class Nutricionista extends ProfissionalSaude`) e fechado para modificação (OCP)!',
          previewSnippet: `  conduzirAtendimento(paciente, profissional) {\n    profissional.realizarAtendimento(paciente);\n  }\n  // Nova especialidade sem alterar AgendaService:\n  // class Nutricionista extends ProfissionalSaude { ... }`,
        },
        {
          id: 'editar_else_if',
          label:
            'Adicionar mais um `else if (tipoProf === "nutricionista")` sempre que contratar alguém.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback:
            'Editar o código existente a cada nova especialidade viola diretamente o Princípio Aberto/Fechado (OCP).',
          previewSnippet: `  else if (tipoProf === "nutricionista") { ... }`,
        },
        {
          id: 'duplicar_clinica',
          label: 'Criar uma classe `SistemaClinicaNutricao` copiando todo o código antigo.',
          correct: false,
          errorCategory: 'refatoracao_duplicacao',
          feedback: 'Duplicar o sistema inteiro multiplica bugs e custo de manutenção!',
          previewSnippet: `  // Cópia inteira do sistema legado...`,
        },
      ],
    },
  ],
};

export const PHASES_MAP = {
  [PHASE_1_DATA.id]: PHASE_1_DATA,
  [PHASE_2_DATA.id]: PHASE_2_DATA,
  [PHASE_3_DATA.id]: PHASE_3_DATA,
};

export const PHASES_ORDER = [PHASE_1_DATA.id, PHASE_2_DATA.id, PHASE_3_DATA.id];

function createInitialPhaseState() {
  return {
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

    stage1Assignments: {},
    stage2Assignments: {},
    stage3Assignments: {},
    stage4Selections: {},

    revealedHints: {
      reuniao_chefe: 0,
      heranca_classes: 0,
      atributos_metodos: 0,
      encapsulamento: 0,
      refatoracao: 0,
    },

    sessionStats: {
      hintsOpened: 0,
      errorsCount: 0,
      validationsCount: 0,
    },
  };
}

export class OopEngine {
  constructor(telemetry, onStateChange) {
    this.telemetry = telemetry;
    this.onStateChange = onStateChange || (() => {});

    this.currentPhaseId = PHASE_1_DATA.id;
    this.phaseStates = {
      [PHASE_1_DATA.id]: createInitialPhaseState(),
      [PHASE_2_DATA.id]: createInitialPhaseState(),
      [PHASE_3_DATA.id]: createInitialPhaseState(),
    };
  }

  get state() {
    return this.phaseStates[this.currentPhaseId];
  }

  getCurrentPhaseId() {
    return this.currentPhaseId;
  }

  setCurrentPhase(phaseId) {
    if (!PHASES_MAP[phaseId]) return false;
    this.currentPhaseId = phaseId;
    this.telemetry.setPhase(phaseId);
    const st = this.state;
    this.telemetry.markStageStart(st.activeStage || 'reuniao_chefe', phaseId);
    this.onStateChange(st);
    return true;
  }

  getPhaseData(phaseId = this.currentPhaseId) {
    return PHASES_MAP[phaseId] || PHASE_1_DATA;
  }

  getState(phaseId = this.currentPhaseId) {
    return this.phaseStates[phaseId] || this.state;
  }

  getAllPhasesStatus() {
    return PHASES_ORDER.map((id) => {
      const data = PHASES_MAP[id];
      const st = this.phaseStates[id];
      const techKeys = ['heranca_classes', 'atributos_metodos', 'encapsulamento', 'refatoracao'];
      const techDone = techKeys.filter((k) => st.completedStages[k]).length;
      return {
        id,
        number: data.number,
        shortTitle: data.shortTitle,
        title: data.title,
        clientName: data.clientName,
        isCurrent: id === this.currentPhaseId,
        meetingCompleted: st.meetingCompleted,
        techDone,
        phaseCompleted: st.phaseCompleted,
      };
    });
  }

  getNextPhaseId() {
    const idx = PHASES_ORDER.indexOf(this.currentPhaseId);
    if (idx >= 0 && idx < PHASES_ORDER.length - 1) {
      return PHASES_ORDER[idx + 1];
    }
    return null;
  }

  areAllPhasesCompleted() {
    return PHASES_ORDER.every((id) => this.phaseStates[id].phaseCompleted);
  }

  getProgressRatio() {
    const keys = [
      'reuniao_chefe',
      'heranca_classes',
      'atributos_metodos',
      'encapsulamento',
      'refatoracao',
    ];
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
    this.telemetry.markStageStart(stageId, this.currentPhaseId);
    this.onStateChange(this.state);
  }

  advanceMeetingStep() {
    const data = this.getPhaseData();
    const maxIndex = data.meetingSteps.length - 1;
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
        fase: this.currentPhaseId,
        etapa: 'reuniao_chefe',
        tipoEvento: 'meeting_completed',
        sucesso: true,
      });
      this.telemetry.markStageStart('heranca_classes', this.currentPhaseId);
      this.onStateChange(this.state);
    }
    return { completed: true };
  }

  revealNextHint(stageId) {
    const data = this.getPhaseData();
    const list = data.hintsByStage[stageId] || [];
    const current = this.state.revealedHints[stageId] || 0;
    if (current >= list.length) {
      return { revealed: false, hint: null, total: list.length, current };
    }
    const nextLevel = current + 1;
    this.state.revealedHints[stageId] = nextLevel;
    this.state.sessionStats.hintsOpened += 1;

    this.telemetry.trackEvent({
      fase: this.currentPhaseId,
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
  // ETAPA 1: Modelagem / Herança / Abstração
  // ---------------------------------------------------------------------------
  assignStage1Role(entityId, role) {
    const t0 = performance.now();
    const data = this.getPhaseData();
    const baseName = data.stageCopy.s1BaseEntityName;
    this.telemetry.markStageStart('heranca_classes', this.currentPhaseId);
    this.state.stage1Assignments[entityId] = role;

    const entity = data.stage1Entities.find((e) => e.id === entityId);
    let immediateFeedback = null;

    if (entity && role && role !== entity.expectedRole) {
      let msg = '';
      if (entity.expectedRole === 'external' && (role === 'subclass' || role === 'base')) {
        msg = `Atenção à relação "É-UM" e SRP: ${entity.label} NÃO é um(a) ${baseName}! Ele colabora com o sistema por composição/serviço independente, mas não deve herdar de ${baseName}.`;
      } else if (entity.expectedRole === 'base' && role !== 'base') {
        msg = `${entity.label} representa o contrato/conceito mais geral (superclasse) do qual as especializações derivam. Defina-o como Classe Base.`;
      } else if (entity.expectedRole === 'subclass' && role === 'base') {
        msg = `${entity.label} é uma especialização específica, não a classe base de todas as outras entidades.`;
      } else if (entity.expectedRole === 'subclass' && role === 'external') {
        msg = `${entity.label} É-UM(A) ${baseName}! Ele deve herdar/implementar ${baseName} para aproveitar o contrato polimórfico.`;
      }
      const validationMs = performance.now() - t0;
      immediateFeedback = {
        type: 'warning',
        title: `Conceito de Modelagem — ${entity.label}`,
        message: msg,
        validationMs,
      };
    } else if (entity && role === entity.expectedRole) {
      immediateFeedback = {
        type: 'info',
        title: `Boa escolha para ${entity.label}`,
        message:
          role === 'base'
            ? `${entity.label} atua como superclasse/contrato centralizando o que é comum.`
            : role === 'subclass'
              ? `${entity.label} especializa ${baseName} (relação "É-UM").`
              : `${entity.label} permanece independente (composição / SRP), sem herança indevida.`,
      };
    }

    this.onStateChange(this.state);
    return immediateFeedback;
  }

  validateStage1() {
    const t0 = performance.now();
    const data = this.getPhaseData();
    const baseName = data.stageCopy.s1BaseEntityName;
    this.telemetry.markStageStart('heranca_classes', this.currentPhaseId);
    const attemptNum = this.telemetry.incrementStageAttempt('heranca_classes', this.currentPhaseId);
    this.state.sessionStats.validationsCount += 1;

    const issues = [];
    for (const entity of data.stage1Entities) {
      const chosen = this.state.stage1Assignments[entity.id];
      if (!chosen) {
        issues.push({
          entityId: entity.id,
          category: 'heranca_especializacao',
          text: `Falta classificar "${entity.label}".`,
        });
      } else if (chosen !== entity.expectedRole) {
        let reason;
        if (entity.expectedRole === 'external') {
          reason = `"${entity.label}" não é um(a) ${baseName} e não deve herdar dele(a).`;
        } else if (entity.expectedRole === 'base') {
          reason = `"${entity.label}" deve ser a Classe Base / Contrato Principal.`;
        } else {
          reason = `"${entity.label}" deve ser Subclasse / Implementação de ${baseName}.`;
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
      fase: this.currentPhaseId,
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
        fase: this.currentPhaseId,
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
        summary: `Revise a relação "É-UM" e a separação de responsabilidades em torno de ${baseName}.`,
      };
    }

    this.state.completedStages.heranca_classes = true;
    this.telemetry.trackEvent({
      fase: this.currentPhaseId,
      etapa: 'heranca_classes',
      tipoEvento: 'attempt_success',
      sucesso: true,
      tentativaNum: attemptNum,
      validationMs,
    });
    this.telemetry.markStageStart('atributos_metodos', this.currentPhaseId);
    this.onStateChange(this.state);

    return {
      passed: true,
      attemptNum,
      validationMs,
      issues: [],
      summary: `Modelagem validada! ${baseName} define o contrato base, as especializações herdam corretamente e os colaboradores externos seguem desacoplados.`,
    };
  }

  // ---------------------------------------------------------------------------
  // ETAPA 2: Atributos e Métodos
  // ---------------------------------------------------------------------------
  assignStage2Member(memberId, targetClassId) {
    const t0 = performance.now();
    const data = this.getPhaseData();
    const baseName = data.stageCopy.s1BaseEntityName;
    this.telemetry.markStageStart('atributos_metodos', this.currentPhaseId);

    const member = data.stage2Members.find((m) => m.id === memberId);
    if (!member) return { accepted: false, message: 'Membro desconhecido.' };

    const validationMs = performance.now() - t0;

    if (!targetClassId) {
      delete this.state.stage2Assignments[memberId];
      this.onStateChange(this.state);
      return { accepted: true, cleared: true };
    }

    if (targetClassId !== member.expectedClass) {
      const attemptNum = this.telemetry.incrementStageAttempt(
        'atributos_metodos',
        this.currentPhaseId
      );
      this.state.sessionStats.errorsCount += 1;
      this.state.sessionStats.validationsCount += 1;

      let explanation;
      if (member.expectedClass === baseName) {
        explanation = `Não coloque "${member.signature}" apenas em ${targetClassId}! ${member.reasonCommon}`;
      } else if (targetClassId === baseName) {
        explanation = `"${member.signature}" NÃO pertence à classe base ${baseName}, pois nem todas as especializações possuem isso. ${member.reasonSpecific}`;
      } else {
        explanation = `Atribuição incompatível em ${targetClassId}! ${member.reasonSpecific}`;
      }

      this.telemetry.trackEvent({
        fase: this.currentPhaseId,
        etapa: 'atributos_metodos',
        tipoEvento: 'attempt_error',
        sucesso: false,
        tentativaNum: attemptNum,
        categoriaErro: 'heranca_especializacao',
        descricaoErro: `Atribuiu ${member.signature} em ${targetClassId} (esperado: ${member.expectedClass})`,
        validationMs,
      });

      this.telemetry.trackEvent({
        fase: this.currentPhaseId,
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
    const data = this.getPhaseData();
    this.telemetry.markStageStart('atributos_metodos', this.currentPhaseId);
    const attemptNum = this.telemetry.incrementStageAttempt(
      'atributos_metodos',
      this.currentPhaseId
    );
    this.state.sessionStats.validationsCount += 1;

    const missing = data.stage2Members.filter(
      (m) => this.state.stage2Assignments[m.id] !== m.expectedClass
    );
    const validationMs = performance.now() - t0;
    const passed = missing.length === 0;

    this.telemetry.trackEvent({
      fase: this.currentPhaseId,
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
        fase: this.currentPhaseId,
        etapa: 'atributos_metodos',
        tipoEvento: 'attempt_error',
        sucesso: false,
        tentativaNum: attemptNum,
        categoriaErro: 'heranca_especializacao',
        descricaoErro: desc,
        validationMs,
      });
      this.onStateChange(this.state);
      return { passed: false, validationMs, summary: desc };
    }

    this.state.completedStages.atributos_metodos = true;
    this.telemetry.trackEvent({
      fase: this.currentPhaseId,
      etapa: 'atributos_metodos',
      tipoEvento: 'attempt_success',
      sucesso: true,
      tentativaNum: attemptNum,
      validationMs,
    });
    this.telemetry.markStageStart('encapsulamento', this.currentPhaseId);
    this.onStateChange(this.state);

    return {
      passed: true,
      validationMs,
      summary:
        'Atributos e métodos distribuídos com alta coesão! O contrato comum ficou na classe base e cada especialização possui apenas o que lhe compete.',
    };
  }

  // ---------------------------------------------------------------------------
  // ETAPA 3: Encapsulamento
  // ---------------------------------------------------------------------------
  assignStage3Visibility(memberId, visibility) {
    this.telemetry.markStageStart('encapsulamento', this.currentPhaseId);
    this.state.stage3Assignments[memberId] = visibility;
    this.onStateChange(this.state);
  }

  validateStage3() {
    const t0 = performance.now();
    const data = this.getPhaseData();
    this.telemetry.markStageStart('encapsulamento', this.currentPhaseId);
    const attemptNum = this.telemetry.incrementStageAttempt('encapsulamento', this.currentPhaseId);
    this.state.sessionStats.validationsCount += 1;

    const results = data.stage3Members.map((item) => {
      const chosen = this.state.stage3Assignments[item.id] || null;
      const ok = chosen === item.expectedVisibility;
      let feedback = item.explanation;

      if (!chosen) {
        feedback = `Defina a visibilidade de ${item.owner}.${item.member} antes de validar.`;
      } else if (!ok) {
        if (item.expectedVisibility === 'private' && chosen === 'public') {
          feedback = `VULNERÁVEL! Como público (+), código externo lê ou altera ${item.member} livremente. ${item.explanation}`;
        } else if (item.expectedVisibility === 'private' && chosen === 'protected') {
          feedback = `Quase lá, mas protegido (#) ainda expõe ${item.member} para subclasses sem controle. ${item.explanation}`;
        } else if (item.expectedVisibility === 'protected' && chosen === 'private') {
          feedback = `Bloqueado demais! Como privado (-), nem as subclasses conseguem acessar ${item.member}. Use protegido (#).`;
        } else if (item.expectedVisibility === 'protected' && chosen === 'public') {
          feedback = `Exposto demais! Como público (+), código externo consegue alterar ${item.member}. Use protegido (#).`;
        } else if (item.expectedVisibility === 'public') {
          feedback = `Acesso bloqueado! ${item.member} precisa ser público (+) para que os módulos autorizados consigam invocá-lo.`;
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
      fase: this.currentPhaseId,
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
        fase: this.currentPhaseId,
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
        summary: `${failed.length} ponto(s) ainda estão vulneráveis ou bloqueados na auditoria. Revise os destaques abaixo.`,
      };
    }

    this.state.completedStages.encapsulamento = true;
    this.telemetry.trackEvent({
      fase: this.currentPhaseId,
      etapa: 'encapsulamento',
      tipoEvento: 'attempt_success',
      sucesso: true,
      tentativaNum: attemptNum,
      validationMs,
    });
    this.telemetry.markStageStart('refatoracao', this.currentPhaseId);
    this.onStateChange(this.state);

    return {
      passed: true,
      validationMs,
      results,
      summary:
        'Auditoria de encapsulamento 100% aprovada! Dados sensíveis blindados, acesso de subclasses preservado e interface pública segura.',
    };
  }

  // ---------------------------------------------------------------------------
  // ETAPA 4: Refatoração
  // ---------------------------------------------------------------------------
  selectStage4Option(stepId, optionId) {
    const data = this.getPhaseData();
    this.telemetry.markStageStart('refatoracao', this.currentPhaseId);
    this.state.stage4Selections[stepId] = optionId;

    const step = data.stage4Steps.find((s) => s.id === stepId);
    const option = step?.options.find((o) => o.id === optionId);
    this.onStateChange(this.state);
    return option || null;
  }

  buildStage4PreviewCode() {
    const data = this.getPhaseData();
    const blocks = [];
    for (const step of data.stage4Steps) {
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
    const data = this.getPhaseData();
    this.telemetry.markStageStart('refatoracao', this.currentPhaseId);
    const attemptNum = this.telemetry.incrementStageAttempt('refatoracao', this.currentPhaseId);
    this.state.sessionStats.validationsCount += 1;

    const stepResults = data.stage4Steps.map((step) => {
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
      fase: this.currentPhaseId,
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
        fase: this.currentPhaseId,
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
        summary:
          'Alguma decisão ainda mantém duplicação ou alto acoplamento. Analise o feedback pedagógico abaixo.',
      };
    }

    this.state.completedStages.refatoracao = true;
    this.telemetry.trackEvent({
      fase: this.currentPhaseId,
      etapa: 'refatoracao',
      tipoEvento: 'attempt_success',
      sucesso: true,
      tentativaNum: attemptNum,
      validationMs,
    });

    const allDone = Object.values(this.state.completedStages).every(Boolean);
    if (allDone && !this.state.phaseCompleted) {
      this.state.phaseCompleted = true;
      this.telemetry.trackEvent({
        fase: this.currentPhaseId,
        etapa: 'refatoracao',
        tipoEvento: 'phase_completed',
        sucesso: true,
        metadata: {
          hintsOpened: this.state.sessionStats.hintsOpened,
          errorsCount: this.state.sessionStats.errorsCount,
          allPhasesCompleted: this.areAllPhasesCompleted(),
        },
      });
    }

    this.onStateChange(this.state);
    return {
      passed: true,
      phaseCompleted: this.state.phaseCompleted,
      validationMs,
      stepResults,
      summary: `Refatoração concluída com excelência! O projeto de ${data.clientName} agora está limpo, seguro e extensível.`,
    };
  }

  /**
   * Gera dados estruturados para o diagrama UML dinâmico da fase ativa.
   */
  getDynamicUmlModel() {
    const data = this.getPhaseData();
    const { baseName, baseStereotype, subNames, subRelation, encapAdditions } = data.umlConfig;
    const allNames = [baseName, ...subNames];

    const classes = allNames.map((className) => {
      const isBase = className === baseName;
      const assignedMembers = data.stage2Members.filter(
        (m) => this.state.stage2Assignments[m.id] === className
      );

      const attributes = assignedMembers
        .filter((m) => m.kind === 'atributo')
        .map((m) => `+ ${m.signature}`);
      const methods = assignedMembers
        .filter((m) => m.kind === 'metodo')
        .map((m) => `+ ${m.signature}`);

      if (isBase && encapAdditions?.base) {
        for (const extra of encapAdditions.base) {
          const vis = this.state.stage3Assignments[extra.id];
          if (vis) {
            const line = `${visSymbol(vis)} ${extra.text}`;
            if (extra.kind === 'attr') attributes.push(line);
            else methods.push(line);
          }
        }
      }

      return {
        name: className,
        isBase,
        stereotype: isBase ? baseStereotype : subRelation,
        hierarchyConfirmed: isBase
          ? this.state.stage1Assignments[baseName] === 'base'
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
