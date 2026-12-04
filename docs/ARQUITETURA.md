# Arquitetura Técnica — ByteCraft Solutions Web 3D

Este documento detalha a arquitetura de software, os fluxos de dados, o modelo relacional do banco **Cloudflare D1** e as decisões arquiteturais (**ADRs**) do projeto **ByteCraft Solutions**.

---

## 1. Visão Geral do Sistema

A aplicação adota uma arquitetura **desacoplada em duas camadas** com estratégia **local-first** para resiliência de telemetria:

- **Front-end Web 3D (Estático / GitHub Pages / Cloudflare Workers Assets):** construído com **HTML5, CSS3, JavaScript ES Modules e Three.js** (via Import Map, sem etapa obrigatória de build), garantindo carregamento rápido, portabilidade e fallback automático para planta baixa 2D caso WebGL não esteja disponível.
- **Back-end Serverless (Cloudflare Worker + Cloudflare D1):** API REST de baixa latência na borda (_edge_) responsável por ingerir eventos de telemetria de forma idempotente, calcular KPIs consolidados, proteger rotas administrativas com autenticação `X-Admin-Key` (comparação em tempo constante via SHA-256) e exportar relatórios (`.txt`, `.csv`, `.json`).

```mermaid
flowchart LR
    subgraph Browser["Navegador do Aluno / Professor"]
        UI["HUD, Modais e Acessibilidade<br/>(js/main.js + style.css)"]
        Scene["Escritório 3D Low-Poly<br/>(js/scene3d.js + Three.js)"]
        Engine["Motor Pedagógico POO<br/>(js/oopEngine.js)"]
        Admin["Painel Admin<br/>(js/adminPanel.js)"]
        Tel["TelemetryService<br/>(js/telemetry.js)"]
        LS[("localStorage<br/>(Fila Offline + Arquivo Local)")]
    end

    subgraph Edge["Cloudflare Edge"]
        Worker["Cloudflare Worker API<br/>(worker/src/index.js)"]
        D1[("Cloudflare D1 SQLite<br/>(sessions + events)")]
    end

    UI <--> Scene
    UI <--> Engine
    UI --> Admin
    Engine --> Tel
    UI --> Tel
    Tel <--> LS
    Admin <--> LS
    Tel -- "POST /api/events<br/>(fetch keepalive / sendBeacon)" --> Worker
    Admin -- "GET /api/metrics, /api/export<br/>DELETE /api/admin/data<br/>(Header: X-Admin-Key)" --> Worker
    Worker <--> D1
```

---

## 2. Organização Modular

| Módulo                                          | Responsabilidade Principal                                                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [`index.html`](../index.html)                   | Estrutura semântica HTML5, import map do Three.js, regiões ARIA e contêineres de modais                                  |
| [`style.css`](../style.css)                     | Design system com tokens CSS, tema padrão, modo Alto Contraste, ampliação de fonte e responsividade                      |
| [`js/config.js`](../js/config.js)               | Metadados das 3 fases, catálogo de etapas, categorias de erro, endpoints e resolução da URL do Worker                    |
| [`js/oopEngine.js`](../js/oopEngine.js)         | Regras pedagógicas das Fases 1, 2 e 3, validações com medição `validationMs`, dicas graduais e modelo UML ao vivo        |
| [`js/scene3d.js`](../js/scene3d.js)             | Escritório 3D low-poly, avatares, maquetes dinâmicas por fase, Terminal Admin físico, raycasting e fallback 2D           |
| [`js/main.js`](../js/main.js)                   | Orquestrador da interface (HUD, modais, atalhos `WASD`/`E`/`C`/`F9`/`Alt+Shift+P`, rodapé fixo de validação)             |
| [`js/telemetry.js`](../js/telemetry.js)         | Geração de `sessionId`/`eventId`, fila offline em `localStorage`, sincronização resiliente e cálculo de KPIs             |
| [`js/adminPanel.js`](../js/adminPanel.js)       | Autenticação `X-Admin-Key`, mescla deduplicada D1 + local, filtros multidimensionais e exportações `.txt`/`.csv`/`.json` |
| [`worker/src/index.js`](../worker/src/index.js) | API HTTP do Cloudflare Worker (CORS, validação de payload, idempotência, autenticação SHA-256 e consultas D1)            |
| [`worker/schema.sql`](../worker/schema.sql)     | DDL relacional (`sessions` e `events`) e índices otimizados para consultas analíticas                                    |

---

## 3. Fluxo de Interação e Sincronização de Telemetria

O diagrama abaixo ilustra como cada validação pedagógica é processada localmente em tempo real e sincronizada de maneira assíncrona com o Cloudflare D1, sem bloquear a experiência do estudante:

```mermaid
sequenceDiagram
    actor Estudante
    participant UI as ByteCraftApp (main.js)
    participant Engine as OopEngine
    participant Tel as TelemetryService
    participant LS as localStorage
    participant Worker as Cloudflare Worker
    participant D1 as Cloudflare D1

    Estudante->>UI: Clica em "Validar Modelagem"
    UI->>Engine: validateStage1()
    Engine->>Engine: Avalia regras POO e mede validationMs
    Engine->>Tel: trackEvent(validation_result + attempt_success/error)
    Tel->>LS: Persiste evento no histórico e na fila de envio
    Engine-->>UI: Retorna resultado + feedback pedagógico
    UI-->>Estudante: Exibe banner de sucesso com botão "Ir para o próximo módulo →"

    par Sincronização Assíncrona
        Tel->>Worker: POST /api/events { events: [...] }
        Worker->>D1: UPSERT sessions + INSERT OR IGNORE events
        Worker->>D1: Recalcula contadores agregados da sessão
        Worker-->>Tel: HTTP 201 { ok: true, accepted }
        Tel->>LS: Remove eventos confirmados da fila
    end
```

> **Resiliência offline:** caso o dispositivo perca conexão ou a aba seja fechada antes da confirmação HTTP, os eventos permanecem na fila do `localStorage` e são reenviados automaticamente pelo timer periódico, pelo evento `online` ou via `navigator.sendBeacon` em `visibilitychange` / `pagehide`.

---

## 4. Modelo de Dados (Cloudflare D1)

Definido em [`worker/schema.sql`](../worker/schema.sql), o banco relacional possui duas tabelas normalizadas com integridade referencial (`ON DELETE CASCADE`) e 7 índices voltados às consultas do Painel Admin:

```mermaid
erDiagram
    SESSIONS ||--o{ EVENTS : "registra (1:N)"

    SESSIONS {
        TEXT session_id PK
        TEXT fase
        TEXT app_version
        TEXT started_at
        TEXT last_seen_at
        INTEGER completed
        TEXT completed_at
        INTEGER total_duration_ms
        INTEGER hints_opened
        INTEGER total_errors
        INTEGER total_successes
        INTEGER used_high_contrast
        INTEGER used_large_font
        INTEGER is_test
        TEXT user_agent
        TEXT origin
    }

    EVENTS {
        TEXT event_id PK
        TEXT session_id FK
        TEXT timestamp
        TEXT fase
        TEXT etapa
        TEXT tipo_evento
        INTEGER sucesso
        INTEGER tentativa_num
        TEXT categoria_erro
        TEXT descricao_erro
        INTEGER dica_nivel
        INTEGER stage_duration_ms
        INTEGER session_duration_ms
        REAL validation_ms
        INTEGER accessibility_high_contrast
        INTEGER accessibility_large_font
        INTEGER is_test
        TEXT metadata_json
        TEXT created_at
    }
```

---

## 5. Decisões Arquiteturais (ADRs)

### ADR-001: Front-end em ES Modules nativos sem bundler de produção

- **Contexto:** o jogo precisa ser hospedado gratuitamente no GitHub Pages e Cloudflare Workers Static Assets com manutenção simples por estudantes e docentes.
- **Decisão:** utilizar ES Modules nativos (`<script type="module">`) com `<script type="importmap">` apontando para Three.js `0.170.0`.
- **Consequência:** deploy instantâneo sem artefatos de build quebrados; ferramentas de qualidade (ESLint, Stylelint, HTMLHint, Prettier, Vitest) atuam exclusivamente em desenvolvimento e CI.

### ADR-002: Telemetria Local-First + Idempotência no D1

- **Contexto:** laboratórios escolares podem ter redes instáveis ou restrições temporárias de acesso.
- **Decisão:** gravar todo evento primeiro em `localStorage`, atribuir `eventId` único e usar `INSERT OR IGNORE` no D1 com recálculo exato de agregados por sessão.
- **Consequência:** nenhuma métrica pedagógica é perdida e retries de rede nunca geram duplicatas nos KPIs.

### ADR-003: Autenticação Administrativa com `ADMIN_KEY` fora do repositório

- **Contexto:** o repositório é público no GitHub; expor credenciais no código comprometeria a integridade dos dados coletados.
- **Decisão:** armazenar `ADMIN_KEY` exclusivamente como **Secret** no Cloudflare Worker, validar via comparação em tempo constante de hashes SHA-256 (`verifyAdminKey`) e falhar de forma fechada (`HTTP 503` se não configurado, `HTTP 401` se inválido).
- **Consequência:** proteção das rotas `/api/metrics`, `/api/export` e `/api/admin/data` sem acoplamento de segredos no código-fonte.

### ADR-004: Fallback 2D automático para ambientes sem WebGL

- **Contexto:** computadores antigos ou navegadores sem aceleração de hardware podem falhar ao instanciar `WebGLRenderer`.
- **Decisão:** capturar falhas de inicialização em `OfficeScene3D` e renderizar automaticamente uma planta baixa interativa 2D com acesso a todas as estações (incluindo a Central Admin).
- **Consequência:** 100% de continuidade pedagógica independentemente do hardware do aluno.
