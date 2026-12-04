# ByteCraft Solutions — Versão Web 3D + Cloudflare D1 + Painel Admin

[![CI — Qualidade, Linters e Testes](https://github.com/maaryhabad/bytecraft-solutions-web/actions/workflows/ci.yml/badge.svg)](https://github.com/maaryhabad/bytecraft-solutions-web/actions/workflows/ci.yml)

Jogo educativo **Web 3D** para o ensino de **Programação Orientada a Objetos (POO)** — abordando classes, objetos, herança, polimorfismo, encapsulamento, refatoração e princípios SOLID — desenvolvido com **HTML5, CSS3, JavaScript (ES Modules) e Three.js**, integrado a um backend **Cloudflare Worker + Cloudflare D1** para coleta automática de telemetria pedagógica e visualização/exportação via **Painel Admin**.

Projeto estruturado para atender à **Atividade Extensionista III (Análise)** do curso de **Bacharelado em Sistemas de Informação**.

---

## Documentação Completa

| Documento                                                              | Conteúdo                                                                                                                        |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| [`docs/ARQUITETURA.md`](./docs/ARQUITETURA.md)                         | Arquitetura em camadas, diagramas Mermaid (componentes, sequência de telemetria e DER do Cloudflare D1) e ADRs                  |
| [`docs/DOCUMENTACAO_PEDAGOGICA.md`](./docs/DOCUMENTACAO_PEDAGOGICA.md) | Matriz curricular (Taxonomia de Bloom), taxonomia de erros pedagógicos, acessibilidade WCAG e catálogo de KPIs                  |
| [`docs/API.md`](./docs/API.md)                                         | Referência completa da API REST do Cloudflare Worker (rotas, parâmetros, autenticação `X-Admin-Key`, códigos HTTP e exemplos)   |
| [`docs/QUALIDADE_E_TESTES.md`](./docs/QUALIDADE_E_TESTES.md)           | Estratégia de testes (Vitest + `happy-dom` + `node:sqlite`), cobertura V8, linters (ESLint, Stylelint, HTMLHint, Prettier) e CI |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md)                                 | Guia de contribuição, padrões de código, checklist de PR e boas práticas de segurança                                           |

---

## 1. Funcionalidades Principais

- **Escritório 3D Low-Poly (Three.js):** cenário interativo da software house _ByteCraft Solutions_ com movimentação acessível (`WASD`, setas ou clique no chão), interação por proximidade (`E`) ou clique direto nas estações, e reação visual dinâmica conforme a fase ativa (maquete temática sobre a mesa, monitores dinâmicos, rack de servidores com LEDs por etapa, quadro UML, **totem físico Central Admin** e partículas de conclusão). Inclui fallback automático em planta baixa 2D caso WebGL não esteja disponível.
- **Trilha Completa de 3 Fases de POO:**
  - **Fase 1 — "O caos no PetShop" (PetShop Patinhas Felizes):** Classes, Herança (`Animal → Cachorro, Gato, Papagaio`), Atributos/Métodos, Encapsulamento (`+`/`#`/`-`) e Refatoração procedural.
  - **Fase 2 — "O Labirinto dos Pagamentos" (TechNova E-commerce):** Abstração (`MetodoPagamento`), Polimorfismo Real (`PagamentoPix`, `PagamentoCartao`, `PagamentoBoleto`), Composição (`CarrinhoDeCompras`), Encapsulamento Financeiro (PCI) e Refatoração.
  - **Fase 3 — "A Crise na Clínica Vida+" (Clínica Médica Vida+):** Desmontando uma _God Class_ com Coesão, Baixo Acoplamento, Encapsulamento LGPD e Princípios SOLID (**SRP**, **OCP**, **DIP**).
- **Terminal de POO Ergônomico:** barra de validação permanentemente fixada no rodapé em todas as etapas e botão **"Ir para o próximo módulo →"** posicionado junto ao banner verde de sucesso.
- **Caderno do Trainee (`C`):** acessível a qualquer momento em todas as fases com briefing/requisitos, **diagrama UML atualizado ao vivo** e **dicas graduais** (3 níveis por etapa com registro automático na telemetria).
- **Acessibilidade:** controles integrados no HUD para **Alto Contraste** e **Aumento de Fonte**, persistidos e registrados na telemetria.
- **Telemetria Automática + Fallback Local:** coleta `sessionId`, timestamps ISO, eventos (`session_start`, `meeting_completed`, `hint_opened`, `attempt_error`, `attempt_success`, `validation_result`, `phase_completed`, `accessibility_toggled`), categorias de erro (`heranca_especializacao`, `encapsulamento_visibilidade`, `refatoracao_duplicacao`, `outro`), tempo por etapa/sessão e `validationMs`. Envia de forma assíncrona via `fetch(..., { keepalive: true })` e `sendBeacon`, mantendo fila de reenvio automático em `localStorage`.
- **Painel Admin (`F9`, `Alt + Shift + P` ou Terminal Admin no escritório 3D):** acessível caminhando/clicando no totem **Central Admin (Telemetria)** no canto inferior direito do escritório 3D (ou pelos atalhos `F9` / `Alt + Shift + P` / `Ctrl + Alt + P`), com autenticação por `X-Admin-Key`, KPIs consolidados, filtros, tabelas de sessões/eventos, mescla automática com dados locais, exportação em **`.txt`**, **`.csv`**, **`.json`**, cópia rápida do resumo e limpeza de dados de teste.

---

## 2. Estrutura de Arquivos

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                   # CI GitHub Actions (ESLint, Stylelint, HTMLHint, Prettier e Vitest + V8)
├── docs/
│   ├── API.md                       # Referência REST do Cloudflare Worker
│   ├── ARQUITETURA.md               # Arquitetura, diagramas Mermaid e ADRs
│   ├── DOCUMENTACAO_PEDAGOGICA.md   # Matriz pedagógica (Bloom), erros e KPIs
│   └── QUALIDADE_E_TESTES.md        # Estratégia de testes, cobertura e linters
├── tests/
│   ├── adminPanel.test.js           # Testes DOM/integração do Painel Admin
│   ├── config.test.js               # Testes de configuração e URL do Worker
│   ├── oopEngine.test.js            # Testes das 3 fases, 4 etapas e UML ao vivo
│   ├── telemetry.test.js            # Testes de fila offline, sendBeacon e KPIs
│   └── worker.test.js               # Testes de integração do Worker sobre schema.sql real (node:sqlite)
├── js/
│   ├── config.js                    # URL do Cloudflare Worker, endpoints e configurações do jogo
│   ├── main.js                      # Orquestrador principal (HUD, modais, atalhos e acessibilidade)
│   ├── scene3d.js                   # Cenário 3D low-poly (Three.js), controles e Terminal Admin físico
│   ├── oopEngine.js                 # Motor pedagógico das Fases 1, 2 e 3 e UML ao vivo
│   ├── telemetry.js                 # Coleta de métricas, fila em localStorage e envio assíncrono
│   └── adminPanel.js                # Painel Admin (F9 / Alt + Shift + P / Terminal 3D), KPIs e exportações
├── worker/
│   ├── package.json                 # Scripts do Wrangler
│   ├── wrangler.toml                # Configuração do Cloudflare Worker e binding do D1
│   ├── schema.sql                   # Script SQL das tabelas `sessions` e `events` no Cloudflare D1
│   └── src/
│       └── index.js                 # API HTTP (CORS, /api/events, /api/metrics, /api/export, DELETE)
├── index.html                       # Página raiz (GitHub Pages) com import map do Three.js
├── style.css                        # Design system, responsividade, alto contraste e fonte ampliada
├── package.json                     # Scripts de testes, cobertura, linters e formatação
├── eslint.config.js                 # ESLint 9 (Flat Config)
├── .stylelintrc.json                # Stylelint (stylelint-config-standard)
├── .htmlhintrc                      # HTMLHint (validação HTML5/semântica)
├── .prettierrc.json                 # Prettier (formatação padronizada)
├── vitest.config.js                 # Vitest + happy-dom + limiares de cobertura V8
├── CONTRIBUTING.md                  # Guia de contribuição
└── README.md                        # Documentação principal e guia de deploy
```

---

## 3. Como Testar e Validar Localmente

### 3.1. Executar o jogo localmente

Como o projeto utiliza ES Modules (`type="module"`), execute um servidor HTTP estático na raiz do repositório (não abra via `file://`):

```bash
# Opção 1: Python 3 (ou npm run dev)
python3 -m http.server 8080

# Opção 2: Node.js
npx serve . -l 8080
```

Acesse `http://localhost:8080` no navegador.

> **Dica:** mesmo sem o Cloudflare Worker configurado, o jogo funciona 100% no navegador gravando toda a telemetria em `localStorage`. Clique no totem **Central Admin** no canto inferior direito do escritório 3D (ou pressione **`F9`** / **`Alt + Shift + P`**) e clique em **"Abrir Modo Local (Offline)"** para validar o Painel Admin e as exportações.

### 3.2. Executar Linters, Formatação e Suíte de Testes (Node.js 22+)

```bash
# Instalar dependências de qualidade (apenas desenvolvimento)
npm install

# Executar portão completo de qualidade (ESLint + Stylelint + HTMLHint + Prettier + Vitest Coverage)
npm run check

# Comandos individuais
npm run lint           # ESLint (JS) + Stylelint (CSS) + HTMLHint (HTML)
npm run format:check   # Verifica formatação Prettier
npm run test           # Executa os 38 testes unitários e de integração
npm run test:coverage  # Executa testes com relatório de cobertura V8 em ./coverage/
```

---

## 4. Passo a Passo — Deploy do Backend (Cloudflare D1 + Cloudflare Worker)

### Pré-requisitos

- Conta gratuita na [Cloudflare](https://dash.cloudflare.com/)
- Node.js 18+ instalado (Node.js 22+ recomendado para rodar a suíte de testes local)

### 4.1. Instalar dependências e autenticar no Wrangler

```bash
cd worker
npm install
npx wrangler login
```

### 4.2. Criar o banco de dados Cloudflare D1

```bash
npx wrangler d1 create bytecraft-db
```

Copie o `database_id` gerado e atualize `worker/wrangler.toml`.

### 4.3. Executar o `schema.sql` no D1

Para criar as tabelas `sessions` e `events` (com índices) no banco remoto de produção:

```bash
npx wrangler d1 execute bytecraft-db --remote --file=./schema.sql
```

### 4.4. Configurar o segredo `ADMIN_KEY` e o CORS

1. Defina a chave secreta forte para o Painel Admin (ela será enviada no header `X-Admin-Key` e **nunca** deve ser salva no repositório público):
   - **Via terminal:**
     ```bash
     npx wrangler secret put ADMIN_KEY
     ```
   - **Ou via painel da Cloudflare:** **Workers & Pages → `bytecraft-telemetry` → Settings → Variables and Secrets → + Add → Type: Secret → Name: `ADMIN_KEY` → Deploy**.

2. Em `worker/wrangler.toml`, ajuste a variável `ALLOWED_ORIGINS` com as URLs do front-end (Workers, GitHub Pages e `localhost`).

### 4.5. Fazer o deploy do Cloudflare Worker

```bash
npx wrangler deploy
```

Teste rapidamente o endpoint de saúde:

```bash
curl https://bytecraft-telemetry.maryh-abad.workers.dev/api/health
```

Resposta esperada: `{"status":"ok","database":"connected",...}`.

---

## 5. Passo a Passo — Publicar o Front-end no GitHub Pages

1. Confirme em [`js/config.js`](./js/config.js) a `workerBaseUrl` do seu Worker (sem barra final).
2. Faça commit e push das alterações para a branch `main`.
3. No GitHub, acesse **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main`, `/ (root)`)** e clique em **Save**.

---

## 6. Uso do Painel Admin e Exportação de Dados

1. Com o jogo aberto no navegador, clique/caminhe até o totem **Central Admin (Telemetria)** no canto inferior direito do escritório 3D ou pressione **`F9`** (também funciona com **`Alt + Shift + P`** ou **`Ctrl + Alt + P`**).
2. Informe a **URL do Cloudflare Worker** (já preenchida a partir de `js/config.js`) e sua **`ADMIN_KEY`**, depois clique em **Conectar ao Cloudflare D1**.
3. Utilize os filtros (Origem, Fase, Etapa, Tipo de Evento, Categoria de Erro, Busca) e as abas (**KPIs e Análises**, **Sessões**, **Eventos**).
4. Use os botões de ação para a entrega da Atividade Extensionista III:
   - **Baixar Relatório (.txt):** relatório estruturado com KPIs, desempenho por fase/etapa e erros pedagógicos.
   - **Baixar Dados (.csv):** tabela compatível com Excel/Google Sheets (UTF-8 com BOM).
   - **Baixar Backup (.json):** snapshot completo das sessões, eventos e KPIs.
   - **Copiar Resumo (.txt):** copia o relatório diretamente para a área de transferência.
   - **Limpar Dados de Teste:** remove dados locais e sessões de teste (`localhost` / `?test=1`) do D1.
