# ByteCraft Solutions — Versão Web 3D + Cloudflare D1 + Painel Admin

Jogo educativo **Web 3D** para o ensino de **Programação Orientada a Objetos (POO)** — abordando classes, objetos, herança, polimorfismo, encapsulamento e refatoração — desenvolvido com **HTML5, CSS3, JavaScript (ES Modules) e Three.js**, integrado a um backend **Cloudflare Worker + Cloudflare D1** para coleta automática de telemetria pedagógica e visualização/exportação via **Painel Admin**.

Projeto estruturado para atender à **Atividade Extensionista III (Análise)** do curso de **Bacharelado em Sistemas de Informação**.

---

## 1. Funcionalidades Principais

- **Escritório 3D Low-Poly (Three.js):** cenário interativo da software house *ByteCraft Solutions* com movimentação acessível (`WASD`, setas ou clique no chão), interação por proximidade (`E`) ou clique direto nas estações, e reação visual em tempo real (monitores dinâmicos, rack de servidores com LEDs por etapa, maquete dos pets e partículas de conclusão). Inclui fallback automático em planta baixa 2D caso WebGL não esteja disponível.
- **Fase 1 — "O caos no PetShop":**
  1. **Sala de Reunião com o Chefe:** briefing interativo com o Tech Lead Carlos e a cliente Dona Helena (*PetShop Patinhas Felizes*).
  2. **Caderno do Trainee (`C`):** acessível a qualquer momento com briefing/requisitos, **diagrama UML dinâmico** e **dicas graduais** (3 níveis por etapa com registro automático na telemetria).
  3. **Estação de Trabalho (Terminal de POO):**
     - **Etapa 1 — Herança e Classes:** modelagem da relação *"É-UM"* (`Animal` base; `Cachorro`, `Gato` e `Papagaio` subclasses; `Veterinario` e `NotaFiscal` fora da herança).
     - **Etapa 2 — Atributos e Métodos:** distribuição de membros comuns e especializados com **feedback pedagógico imediato** quando um comportamento incompatível é atribuído.
     - **Etapa 3 — Encapsulamento:** definição de visibilidade (`+` público, `#` protegido, `-` privado) com simulação de ataque de bugs.
     - **Etapa 4 — Refatoração:** transformação de código legado procedural (`if/else if` repetitivo) para POO limpa com polimorfismo, encapsulamento e preview ao vivo.
- **Acessibilidade:** controles integrados no HUD para **Alto Contraste** e **Aumento de Fonte**, persistidos e registrados na telemetria.
- **Telemetria Automática + Fallback Local:** coleta `sessionId`, timestamps ISO, eventos (`session_start`, `meeting_completed`, `hint_opened`, `attempt_error`, `attempt_success`, `validation_result`, `phase_completed`, `accessibility_toggled`), categorias de erro (`heranca_especializacao`, `encapsulamento_visibilidade`, `refatoracao_duplicacao`, `outro`), tempo por etapa/sessão e `validationMs`. Envia de forma assíncrona via `fetch(..., { keepalive: true })` e `sendBeacon`, mantendo fila de reenvio automático em `localStorage`.
- **Painel Admin Discreto (`Ctrl + Shift + A`):** autenticação por `X-Admin-Key`, KPIs consolidados, filtros, tabelas de sessões/eventos, mescla automática com dados locais, exportação em **`.txt`**, **`.csv`**, **`.json`**, cópia rápida do resumo e limpeza de dados de teste.

---

## 2. Estrutura de Arquivos

```text
.
├── index.html               # Página raiz (GitHub Pages) com import map do Three.js
├── style.css                # Design system, responsividade, alto contraste e fonte ampliada
├── README.md                # Documentação e guia completo de deploy
├── js/
│   ├── config.js            # URL do Cloudflare Worker, endpoints e configurações do jogo
│   ├── main.js              # Orquestrador principal (HUD, modais, atalhos e acessibilidade)
│   ├── scene3d.js           # Cenário 3D low-poly (Three.js), controles e feedback visual
│   ├── oopEngine.js         # Motor pedagógico da Fase 1 ("O caos no PetShop") e UML ao vivo
│   ├── telemetry.js         # Coleta de métricas, fila em localStorage e envio assíncrono
│   └── adminPanel.js        # Painel Admin (Ctrl + Shift + A), KPIs, filtros e exportações
└── worker/
    ├── package.json         # Scripts do Wrangler
    ├── wrangler.toml        # Configuração do Cloudflare Worker e binding do D1
    ├── schema.sql           # Script SQL das tabelas `sessions` e `events` no Cloudflare D1
    └── src/
        └── index.js         # API HTTP (CORS, /api/events, /api/metrics, /api/export, DELETE)
```

---

## 3. Como Testar Localmente

Como o projeto utiliza ES Modules (`type="module"`), execute um servidor HTTP estático na raiz do repositório (não abra via `file://`):

```bash
# Opção 1: Python 3
python3 -m http.server 8080

# Opção 2: Node.js
npx serve . -l 8080
```

Acesse `http://localhost:8080` no navegador.

> **Dica:** mesmo sem o Cloudflare Worker configurado, o jogo funciona 100% no navegador gravando toda a telemetria em `localStorage`. Pressione **`Ctrl + Shift + A`** e clique em **"Abrir Modo Local (Offline)"** para validar o Painel Admin e as exportações.

---

## 4. Passo a Passo — Deploy do Backend (Cloudflare D1 + Cloudflare Worker)

### Pré-requisitos
- Conta gratuita na [Cloudflare](https://dash.cloudflare.com/)
- Node.js 18+ instalado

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

O Wrangler exibirá no terminal um bloco parecido com:

```toml
[[d1_databases]]
binding = "DB"
database_name = "bytecraft-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

Copie o `database_id` gerado e cole no arquivo `worker/wrangler.toml`, substituindo `SUBSTITUA_PELO_DATABASE_ID_DO_CLOUDFLARE_D1`.

### 4.3. Executar o `schema.sql` no D1

Para criar as tabelas `sessions` e `events` (com índices) no banco remoto de produção:

```bash
npx wrangler d1 execute bytecraft-db --remote --file=./schema.sql
```

*(Opcional, para desenvolvimento local com `wrangler dev`)*:

```bash
npx wrangler d1 execute bytecraft-db --local --file=./schema.sql
```

### 4.4. Configurar o segredo `ADMIN_KEY` e o CORS

1. Defina uma chave secreta forte para o Painel Admin (ela será enviada no header `X-Admin-Key`):

```bash
npx wrangler secret put ADMIN_KEY
```

2. Em `worker/wrangler.toml`, ajuste a variável `ALLOWED_ORIGINS` com a URL do seu GitHub Pages (e `localhost` se desejar testar localmente):

```toml
[vars]
ALLOWED_ORIGINS = "https://SEU-USUARIO.github.io,http://localhost:8080"
```

### 4.5. Fazer o deploy do Cloudflare Worker

```bash
npx wrangler deploy
```

Ao final, o Wrangler mostrará a URL pública do Worker, por exemplo:

```text
https://bytecraft-telemetry.seu-subdominio.workers.dev
```

Teste rapidamente o endpoint de saúde:

```bash
curl https://bytecraft-telemetry.seu-subdominio.workers.dev/api/health
```

Resposta esperada: `{"status":"ok","database":"connected",...}`.

---

## 5. Passo a Passo — Publicar o Front-end no GitHub Pages

1. Abra o arquivo `js/config.js` e preencha `workerBaseUrl` com a URL do seu Worker (sem barra final):

```js
workerBaseUrl: 'https://bytecraft-telemetry.seu-subdominio.workers.dev',
```

2. Faça commit e push das alterações para a branch `main`:

```bash
git add .
git commit -m "Configura URL do Cloudflare Worker"
git push origin main
```

3. No GitHub, acesse o repositório e vá em **Settings → Pages**:
   - Em **Build and deployment → Source**, selecione **Deploy from a branch**.
   - Escolha a branch **`main`** e a pasta **`/ (root)`**.
   - Clique em **Save**.
4. Aguarde ~1 minuto e acesse o link publicado em `https://SEU-USUARIO.github.io/bytecraft-solutions-web/`.

---

## 6. Uso do Painel Admin e Exportação de Dados

1. Com o jogo aberto no navegador, pressione **`Ctrl + Shift + A`**.
2. Informe a **URL do Cloudflare Worker** (já preenchida a partir de `js/config.js`) e sua **`ADMIN_KEY`**, depois clique em **Conectar ao Cloudflare D1**.
3. Utilize os filtros (Origem, Etapa, Tipo de Evento, Categoria de Erro, Busca) e as abas (**KPIs e Análises**, **Sessões**, **Eventos**).
4. Use os botões de ação para a entrega da Atividade Extensionista III:
   - **Baixar Relatório (.txt):** relatório estruturado com KPIs, desempenho por etapa e erros pedagógicos.
   - **Baixar Dados (.csv):** tabela compatível com Excel/Google Sheets (UTF-8 com BOM).
   - **Baixar Backup (.json):** snapshot completo das sessões, eventos e KPIs.
   - **Copiar Resumo (.txt):** copia o relatório diretamente para a área de transferência.
   - **Limpar Dados de Teste:** remove dados locais e sessões de teste (`localhost` / `?test=1`) do D1.

### Endpoints da API do Worker

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Pública | Verifica status do Worker e conexão D1 |
| `POST` | `/api/events` | Pública (CORS) | Recebe 1 evento ou lote `{ "events": [...] }` |
| `GET` | `/api/metrics` | `X-Admin-Key` | Retorna KPIs, sessões e eventos filtrados |
| `GET` | `/api/export?format=txt\|csv\|json` | `X-Admin-Key` | Baixa relatório direto do Worker |
| `DELETE` | `/api/admin/data?scope=test\|all` | `X-Admin-Key` | Limpa dados de teste (ou todos com `scope=all`) |