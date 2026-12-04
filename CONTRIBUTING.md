# Guia de Contribuição — ByteCraft Solutions

Obrigado por contribuir com o **ByteCraft Solutions**! Siga as diretrizes abaixo para manter a qualidade técnica, a acessibilidade e a segurança do projeto.

---

## 1. Requisitos de Ambiente

- **Node.js 22+** (necessário para suporte nativo a `node:sqlite` na suíte de integração do Worker)
- **Python 3** (ou `npx serve`) para servir o front-end estático localmente

```bash
npm install
npm run dev
```

---

## 2. Padrões de Código e Boas Práticas

- **JavaScript:** ES Modules nativos, `const`/`let` (nunca `var`), igualdade estrita (`===`), sem código morto ou variáveis não utilizadas.
- **CSS:** respeitar os tokens de tema (`--surface-*`, `--ink-*`, `--accent-*`, `--tone-*`) para garantir compatibilidade com **Alto Contraste** e **Fonte Ampliada**.
- **HTML:** manter tags semânticas, atributos ARIA (`role`, `aria-live`, `aria-label`) e IDs únicos.
- **Segurança:** **NUNCA** commitar segredos (`ADMIN_KEY`, tokens da Cloudflare, arquivos `.dev.vars`) no repositório. Use sempre `wrangler secret put` ou **Variables and Secrets (Secret)** no painel da Cloudflare.

---

## 3. Checklist Antes de Abrir um Pull Request

Execute o portão completo de qualidade antes de fazer `git push`:

```bash
npm run format
npm run check
```

Verifique também:

- [ ] Todos os testes novos e existentes passam (`npm run test:coverage`) sem reduzir a cobertura mínima.
- [ ] Alterações de UI foram testadas nos modos padrão, **Alto Contraste** e **Fonte+**.
- [ ] Alterações na API do Worker ou no modelo de dados estão refletidas em [`docs/API.md`](./docs/API.md) e [`docs/ARQUITETURA.md`](./docs/ARQUITETURA.md).
- [ ] Mensagens de commit descrevem claramente o _porquê_ da mudança em português claro e objetivo.
