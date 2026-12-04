# Documentação Pedagógica e Métricas — Atividade Extensionista III

Este documento fundamenta o desenho instrucional do jogo **ByteCraft Solutions**, conectando os objetivos de aprendizagem em **Programação Orientada a Objetos (POO)** às evidências quantitativas coletadas automaticamente pela telemetria.

---

## 1. Matriz Curricular das 3 Fases

Cada fase simula um cliente real atendido pela software house fictícia **ByteCraft Solutions**, progredindo em complexidade cognitiva segundo a **Taxonomia de Bloom** (Compreender → Aplicar → Analisar → Avaliar/Refatorar):

| Fase                                    | Cliente / Cenário        | Conceitos Centrais de POO                                                                                                                       | Nível Cognitivo (Bloom) |
| --------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| **Fase 1 — O caos no PetShop**          | PetShop Patinhas Felizes | Classes, Objetos, Herança (`Animal → Cachorro, Gato, Papagaio`), Relação _É-UM_, Encapsulamento (`+`/`#`/`-`) e Refatoração inicial             | Compreender e Aplicar   |
| **Fase 2 — O Labirinto dos Pagamentos** | TechNova E-commerce      | Abstração (`MetodoPagamento`), Polimorfismo Real (`Pix`, `Cartao`, `Boleto`), Composição (`CarrinhoDeCompras`), Encapsulamento Financeiro (PCI) | Aplicar e Analisar      |
| **Fase 3 — A Crise na Clínica Vida+**   | Clínica Médica Vida+     | Desmontagem de _God Class_, Alta Coesão, Baixo Acoplamento, Proteção de Dados (LGPD) e Princípios **SOLID** (SRP, OCP, DIP)                     | Analisar e Avaliar      |

---

## 2. Estrutura Didática das 5 Etapas por Fase

1. **Reunião com o Chefe (`reuniao_chefe`):** contextualização do problema real, levantamento de requisitos e definição dos sintomas no sistema legado.
2. **Etapa 1 — Modelagem & Hierarquia (`heranca_classes`):** classificação de 6 entidades entre Classe Base/Contrato, Subclasses (relação _É-UM_) e Colaboradores Externos (composição/SRP), com feedback imediato a cada escolha.
3. **Etapa 2 — Atributos e Métodos (`atributos_metodos`):** alocação de atributos e comportamentos entre superclasse e subclasses, prevenindo duplicação e incompatibilidades semânticas (ex.: impedir `voar()` em `Cachorro`).
4. **Etapa 3 — Encapsulamento (`encapsulamento`):** auditoria de segurança contra bugs simulados definindo visibilidade **Público (`+`)**, **Protegido (`#`)** ou **Privado (`-`)**.
5. **Etapa 4 — Refatoração POO (`refatoracao`):** comparação lado a lado (_Antes: Legado_ vs _Depois: Preview POO ao vivo_) em 3 decisões arquiteturais estruturadas.

---

## 3. Taxonomia de Erros Pedagógicos

Todos os erros registrados (`tipoEvento: "attempt_error"`) são classificados em 4 categorias padronizadas para análise extensionista:

| Código (`categoriaErro`)      | Descrição Pedagógica                                                                                               | Exemplos de Ocorrência                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `heranca_especializacao`      | Dificuldade com relação _É-UM_, abstração ou distribuição de responsabilidades entre superclasse e subclasses      | Classificar `Veterinario` como subclasse de `Animal`; colocar `nome` apenas em `Cachorro`                      |
| `encapsulamento_visibilidade` | Exposição indevida de dados sensíveis ou bloqueio excessivo da interface pública/subclasses                        | Deixar `historicoMedico` ou `cpfTutor` público (`+`); deixar `energiaBase` privado (`-`) bloqueando subclasses |
| `refatoracao_duplicacao`      | Manutenção de código procedural, condicionais acopladas (`if/switch` por tipo) ou duplicação (violação de DRY/OCP) | Substituir `if/else` por `switch(pet.tipo)` em vez de polimorfismo                                             |
| `outro`                       | Outros desvios conceituais não enquadrados nas três categorias principais                                          | Categorias auxiliares ou eventos legados                                                                       |

---

## 4. Sistema de Apoio (Caderno do Trainee) e Dicas Graduais

O **Caderno do Trainee** (atalho `C` ou estação física **Quadro UML**) oferece três recursos sem interromper a sessão:

- **Briefing & Requisitos:** checklist dinâmico da fase e glossário de conceitos-chave.
- **Diagrama de Classes UML ao Vivo:** atualizado automaticamente com as classes, atributos, métodos e modificadores (`+`, `#`, `-`) confirmados pelo aluno.
- **Dicas Graduais (3 níveis por etapa):** progridem do conceito teórico (Nível 1) até um exemplo guiado (Nível 3). Cada abertura registra `hint_opened` com `dicaNivel`, permitindo correlacionar autonomia vs. necessidade de andaime pedagógico (_scaffolding_).

---

## 5. Acessibilidade e Inclusão (WCAG)

O jogo implementa recursos nativos de acessibilidade persistidos em `localStorage` e rastreados na telemetria:

- **Alto Contraste (`◐ Contraste`):** aplica paleta de alto contraste tanto nos modais/HUD quanto na iluminação e fundo do cenário 3D.
- **Ampliação de Fonte (`A+ Fonte`):** amplia a escala tipográfica global sem quebrar o layout nem ocultar os botões de validação (rodapé fixo no Terminal de POO).
- **Navegação Multimodal:** movimentação por `WASD`, setas do teclado ou clique no chão; interação por `E` ou clique direto; atalho `C` para Caderno e `Esc` para fechar modais.
- **Feedback Assistivo:** regiões `role="status"` e `aria-live="polite"` para avisos de proximidade, toasts e resultados de validação.
- **Fallback 2D:** garantia de jogabilidade em equipamentos sem suporte a WebGL.

---

## 6. Catálogo de Eventos e KPIs para Relatório Extensionista

| Tipo de Evento (`tipoEvento`) | Momento de Disparo                           | Métrica Analítica Associada                                |
| ----------------------------- | -------------------------------------------- | ---------------------------------------------------------- |
| `session_start`               | Entrada na aplicação                         | Total de sessões e viewport inicial                        |
| `meeting_completed`           | Conclusão do briefing com o Chefe            | Engajamento inicial e tempo de leitura                     |
| `hint_opened`                 | Abertura de dica no Caderno                  | Média de dicas por sessão e por etapa                      |
| `validation_result`           | Toda tentativa de validação técnica          | Latência de validação (`validationMs`) e taxa de acerto    |
| `attempt_error`               | Validação reprovada ou alocação incompatível | Distribuição de dificuldades conceituais (`categoriaErro`) |
| `attempt_success`             | Conclusão de cada etapa técnica              | Tentativas médias até acerto e tempo médio por etapa       |
| `phase_completed`             | Entrega final de uma fase (4/4 etapas)       | Taxa de conclusão global e por fase                        |
| `accessibility_toggled`       | Ativação/desativação de Contraste ou Fonte+  | Taxa de uso de recursos de acessibilidade                  |

Os dados consolidados podem ser visualizados no **Painel Admin** (totem físico **Central Admin** no escritório 3D ou atalhos `F9` / `Alt + Shift + P`) e exportados diretamente em **`.txt`**, **`.csv`** (UTF-8 com BOM para Excel/Google Sheets) e **`.json`**.
