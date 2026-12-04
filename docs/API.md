# Referência da API REST — Cloudflare Worker + D1

Documentação completa dos endpoints HTTP expostos por [`worker/src/index.js`](../worker/src/index.js) para ingestão de telemetria, consulta de métricas, exportação de relatórios e higienização de dados de teste.

**URL base de produção:** `https://bytecraft-telemetry.maryh-abad.workers.dev`

---

## 1. Política de Segurança e CORS

- **CORS:** configurado pela variável `ALLOWED_ORIGINS` em [`worker/wrangler.toml`](../worker/wrangler.toml). Aceita `GET`, `POST`, `DELETE` e `OPTIONS` com headers `Content-Type` e `X-Admin-Key`.
- **Autenticação Administrativa:** todas as rotas de leitura/exportação/exclusão administrativa exigem o header `X-Admin-Key`, comparado em **tempo constante via SHA-256** com o segredo `ADMIN_KEY` configurado no Cloudflare Worker.
- **Fail-Closed:** caso `ADMIN_KEY` não esteja configurado no Worker, rotas protegidas retornam **`503 Service Unavailable`**; chaves ausentes ou inválidas retornam **`401 Unauthorized`**.

---

## 2. Endpoints

### `GET /api/health` (Público)

Verifica disponibilidade do Worker e conectividade com o banco **Cloudflare D1**.

**Resposta `200 OK`:**

```json
{
  "status": "ok",
  "database": "connected",
  "timestamp": "2026-12-04T14:30:00.000Z"
}
```

---

### `POST /api/events` (Público via CORS)

Recebe um único evento ou um lote `{ "events": [...] }` (entre 1 e 100 eventos por requisição). A operação é **idempotente**: eventos repetidos com o mesmo `eventId` são ignorados (`INSERT OR IGNORE`) e os contadores da tabela `sessions` são recalculados com precisão.

**Exemplo de requisição:**

```json
{
  "events": [
    {
      "eventId": "evt_7f9a1c2b3d4e5f",
      "sessionId": "ses_12ab34cd56ef",
      "timestamp": "2026-12-04T14:25:10.000Z",
      "fase": "fase_1_petshop",
      "appVersion": "2.0.0",
      "etapa": "heranca_classes",
      "tipoEvento": "attempt_success",
      "sucesso": true,
      "tentativaNum": 2,
      "stageDurationMs": 42000,
      "sessionDurationMs": 95000,
      "validationMs": 0.42,
      "accessibilityHighContrast": false,
      "accessibilityLargeFont": true,
      "isTest": false
    }
  ]
}
```

**Respostas:**

- `201 Created`: `{ "ok": true, "accepted": 1 }`
- `400 Bad Request`: JSON inválido, lote fora do limite (1..100) ou nenhum evento com `sessionId` e `tipoEvento` válidos.

---

### `GET /api/metrics` (Protegido — `X-Admin-Key`)

Retorna KPIs consolidados, lista de sessões (até 500 mais recentes) e eventos filtrados.

**Query Params opcionais:**

| Parâmetro       | Tipo       | Descrição                                                                                                              |
| --------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| `fase`          | `string`   | Filtra por fase (`fase_1_petshop`, `fase_2_pagamentos`, `fase_3_clinica`)                                              |
| `etapa`         | `string`   | Filtra por etapa (`reuniao_chefe`, `heranca_classes`, `atributos_metodos`, `encapsulamento`, `refatoracao`, `caderno`) |
| `tipoEvento`    | `string`   | Filtra pelo tipo de evento registrado                                                                                  |
| `categoriaErro` | `string`   | Filtra pela categoria de erro pedagógico                                                                               |
| `sessionId`     | `string`   | Busca parcial por identificador de sessão                                                                              |
| `from` / `to`   | `ISO-8601` | Intervalo de data/hora (`timestamp >= from` e `timestamp <= to`)                                                       |
| `limit`         | `number`   | Quantidade máxima de eventos retornados (`10` a `2000`, padrão `500`)                                                  |

**Exemplo `curl`:**

```bash
curl -H "X-Admin-Key: SUA_CHAVE_ADMIN" \
  "https://bytecraft-telemetry.maryh-abad.workers.dev/api/metrics?fase=fase_1_petshop&limit=500"
```

---

### `GET /api/export` (Protegido — `X-Admin-Key`)

Exporta os dados filtrados diretamente do Worker em formato pronto para download. Aceita todos os filtros de `/api/metrics` mais o parâmetro `format`:

| `format` | `Content-Type`                    | Observação                                                                                  |
| -------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| `txt`    | `text/plain; charset=utf-8`       | Relatório estruturado com KPIs, fases, etapas e categorias de erro                          |
| `csv`    | `text/csv; charset=utf-8`         | Tabela de eventos precedida por BOM UTF-8 (`0xEF 0xBB 0xBF`) para compatibilidade com Excel |
| `json`   | `application/json; charset=utf-8` | Backup completo com `generatedAt`, `kpis`, `sessions` e `events` (padrão)                   |

---

### `DELETE /api/admin/data` (Protegido — `X-Admin-Key`)

Remove registros do banco D1 conforme o escopo informado:

- `?scope=test` _(padrão seguro)_: remove apenas sessões e eventos marcados com `is_test = 1` ou originados de `localhost` / `127.0.0.1`, preservando dados reais de produção.
- `?scope=all`: limpa completamente as tabelas `events` e `sessions`.

**Resposta `200 OK`:**

```json
{
  "ok": true,
  "scope": "test",
  "deletedEvents": 14,
  "deletedSessions": 2
}
```

---

## 3. Tabela de Códigos de Status HTTP

| Código | Significado                                                                  |
| ------ | ---------------------------------------------------------------------------- |
| `200`  | Consulta, exportação ou limpeza concluída com sucesso                        |
| `201`  | Evento(s) ingerido(s) com sucesso em `/api/events`                           |
| `204`  | Preflight CORS (`OPTIONS`) aprovado                                          |
| `400`  | Payload inválido ou vazio                                                    |
| `401`  | Header `X-Admin-Key` ausente ou inválido                                     |
| `404`  | Rota não encontrada                                                          |
| `500`  | Erro interno inesperado no Worker                                            |
| `503`  | Segredo `ADMIN_KEY` ainda não configurado nas variáveis do Cloudflare Worker |
