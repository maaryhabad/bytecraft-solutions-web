# Garantia de Qualidade, Linters e Estratégia de Testes

Este documento descreve a infraestrutura de qualidade de software adotada no repositório **ByteCraft Solutions**, cobrindo análise estática, padronização de código, testes automatizados, cobertura e integração contínua (**CI**).

---

## 1. Ferramentas de Qualidade Ativas

| Camada                   | Ferramenta                                     | Configuração                                                                   | Escopo                                                      |
| ------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| **Lint JavaScript**      | **ESLint 9** (Flat Config)                     | [`eslint.config.js`](../eslint.config.js)                                      | `js/**/*.js`, `worker/src/**/*.js`, `tests/**/*.js`         |
| **Lint CSS**             | **Stylelint** (`stylelint-config-standard`)    | [`.stylelintrc.json`](../.stylelintrc.json)                                    | `style.css`                                                 |
| **Lint HTML**            | **HTMLHint**                                   | [`.htmlhintrc`](../.htmlhintrc)                                                | `index.html`                                                |
| **Formatação**           | **Prettier** + **EditorConfig**                | [`.prettierrc.json`](../.prettierrc.json), [`.editorconfig`](../.editorconfig) | JS, CSS, HTML, JSON, MD, YAML                               |
| **Testes Automatizados** | **Vitest** + **happy-dom** + **`node:sqlite`** | [`vitest.config.js`](../vitest.config.js)                                      | Unitários, DOM e Integração Worker + D1                     |
| **Cobertura de Código**  | **V8 Coverage (`@vitest/coverage-v8`)**        | [`vitest.config.js`](../vitest.config.js)                                      | Relatórios `text`, `html`, `lcov` e `json-summary`          |
| **Integração Contínua**  | **GitHub Actions**                             | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)                      | Executa todos os portões de qualidade em cada `push` e `PR` |

---

## 2. Pirâmide e Escopo dos Testes (`tests/`)

| Suíte                                                     | Ambiente               | O que é validado                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`tests/config.test.js`](../tests/config.test.js)         | `happy-dom`            | Catálogo de 3 fases e 5 etapas, fallback de metadados, sobrescrita e normalização da URL do Worker                                                                                                                                                                                                                                                       |
| [`tests/oopEngine.test.js`](../tests/oopEngine.test.js)   | `happy-dom`            | Integridade estrutural das 3 fases, fluxo completo da reunião, dicas graduais, feedback imediato e validação das 4 etapas técnicas, preview de refatoração, diagrama UML dinâmico (`+`/`#`/`-`) e graduação final multi-fase                                                                                                                             |
| [`tests/telemetry.test.js`](../tests/telemetry.test.js)   | `happy-dom`            | Inicialização de sessão, persistência em `localStorage`, acessibilidade, fila de retry em falhas HTTP, envio via `navigator.sendBeacon`, limpeza local e precisão matemática de `computeAnalyticsKpis`                                                                                                                                                   |
| [`tests/adminPanel.test.js`](../tests/adminPanel.test.js) | `happy-dom`            | Tela bloqueada, tratamento de `HTTP 401`/`503`, conexão remota D1 com mescla deduplicada contra `localStorage`, modo local offline, filtros, troca de abas e geração de relatórios `.txt` e `.csv` (com BOM UTF-8 e escape RFC 4180)                                                                                                                     |
| [`tests/worker.test.js`](../tests/worker.test.js)         | `node` + `node:sqlite` | Integração real do Cloudflare Worker executando o [`worker/schema.sql`](../worker/schema.sql) verdadeiro em SQLite em memória: CORS, `/api/health`, idempotência de retries em `/api/events`, autenticação `503`/`401`/`200` com `X-Admin-Key`, filtros em `/api/metrics`, exportações `txt`/`csv`/`json` e limpeza seletiva `scope=test` vs `scope=all` |

---

## 3. Comandos Locais

Instale as dependências de desenvolvimento uma única vez (Node.js 22+):

```bash
npm install
```

Comandos disponíveis no [`package.json`](../package.json):

```bash
# Executar todos os linters (ESLint + Stylelint + HTMLHint)
npm run lint

# Verificar ou corrigir formatação com Prettier
npm run format:check
npm run format

# Executar a suíte de testes
npm test

# Executar testes em modo watch durante desenvolvimento
npm run test:watch

# Executar testes com relatório de cobertura V8 (gera ./coverage/index.html)
npm run test:coverage

# Portão completo de qualidade (Linters + Formatação + Testes com Cobertura)
npm run check
```

---

## 4. Critérios de Aceite (Quality Gates no CI)

O pipeline [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) bloqueia merges com regressões exigindo:

1. **Zero erros** no ESLint, Stylelint e HTMLHint.
2. **100% conformidade** com Prettier (`npm run format:check`).
3. **100% dos testes passando** na suíte Vitest.
4. **Cobertura mínima garantida** (`vitest.config.js`):
   - **Statements:** ≥ 80%
   - **Branches:** ≥ 70%
   - **Functions:** ≥ 80%
   - **Lines:** ≥ 80%
5. **Verificação sintática** do Cloudflare Worker (`node --check worker/src/index.js`) e existência do `worker/schema.sql`.
