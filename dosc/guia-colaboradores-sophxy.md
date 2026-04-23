# Guia de Colaboração — Sophxy (fork baseado no Hermes/AionUI)

Este guia é para quem quiser colaborar com o projeto sem se perder no fluxo.

## 0) Antes de começar (contexto)
- Este projeto é uma evolução/rebrand de base OSS.
- Em superfícies visíveis, usar **Sophxy Agent** (evitar "Sophxy CLI").
- Preserve atribuição e licença do upstream; não faça substituição cega de nomes em arquivos legais.

## 1) Escolha uma tarefa pequena e objetiva
1. Pegue **uma** feature ou **um** bug por vez.
2. Evite PR com mudanças não relacionadas.
3. Se a tarefa for grande, quebre em checkpoints.

## 2) Prepare o ambiente
1. Entre no repositório local.
2. Instale dependências conforme `CONTRIBUTING.md`.
3. Crie uma branch dedicada:
   - `feat/<descricao-curta>` para feature
   - `fix/<descricao-curta>` para correção
   - `docs/<descricao-curta>` para documentação

## 3) Padrões obrigatórios durante implementação
1. Siga as convenções do projeto (`AGENTS.md` + `CONTRIBUTING.md`).
2. Não misture camadas indevidamente:
   - `src/process/` (main process)
   - `src/renderer/` (UI)
   - `src/process/worker/` (workers)
3. Em texto visível ao usuário, use i18n (sem hardcode).

## 4) Checklist local antes de push
Execute:

```bash
bun run format
bun run lint
bunx tsc --noEmit
bunx vitest run
```

Se mexeu com i18n, execute também:

```bash
bun run i18n:types
node scripts/check-i18n.js
```

## 5) Rebranding e compliance (quando aplicável)
1. Priorize rebranding em superfícies de alto impacto (README, setup, banner, labels de UI).
2. Mantenha nomes internos técnicos quando a troca trouxer risco de quebra.
3. Em docs de atribuição/licença, mantenha referência explícita ao upstream.

## 6) Abra o PR com clareza
1. Explique objetivo em 3 blocos:
   - O que mudou
   - Como foi validado
   - Riscos/pendências
2. Inclua evidência de validação (comandos + resultado).
3. Se houver trade-off, deixe explícito no PR.

## 7) Pós-PR
1. Responda feedback em commits pequenos.
2. Re-execute os checks após ajustes.
3. Mantenha a discussão técnica focada no escopo do PR.

---

## Modelo rápido de contribuição
1. Escolher tarefa
2. Criar branch
3. Implementar
4. Rodar checks
5. Abrir PR com evidências
6. Ajustar feedback
7. Merge
