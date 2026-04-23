# Checklist de Release Privado — Sophxy CLI/Cowork

> Objetivo: validar rapidamente que a camada Sophxy está estável sobre a base Hermes antes de uso no cowork.

## 1) Identidade e Rebranding (P0)
- [ ] Superfícies visíveis usam **Sophxy Agent** (não "Sophxy CLI").
- [ ] README principal explica que é fork/rebrand com atribuição ao upstream.
- [ ] Banner/ícones principais carregam sem quebrar build.

## 2) Fluxo crítico (P0)
- [ ] App abre sem erro fatal.
- [ ] Conversa básica funciona (enviar mensagem, receber resposta).
- [ ] Ferramentas base continuam operacionais (arquivos/terminal/web quando habilitado).
- [ ] Sessão/memória não regressaram.

## 3) Multi-agent e skills (P1)
- [ ] Seleção de agentes no GUID/Team funciona.
- [ ] Skills locais carregam e não quebram inicialização.
- [ ] Fluxo de criação/uso de Team não quebra UI.

## 4) Qualidade técnica (P0)
- [ ] `bunx tsc --noEmit` sem erro.
- [ ] `bun run lint:fix` executado (ou `bun run lint` limpo).
- [ ] `bun run format` executado (ou `bun run format:check` limpo).
- [ ] `bun run test` passa no mínimo suíte essencial.

## 5) Go/No-Go
- [ ] Sem regressão crítica em fluxo principal.
- [ ] Sem crash em abertura/login/conversa.
- [ ] Documentação mínima atualizada.

---

## Comandos de validação rápida
```bash
bunx tsc --noEmit
bun run lint
bun run format:check
bun run test
```

## Critério de promoção
Promover para uso interno estável apenas quando todos os itens P0 estiverem concluídos e os P1 não apresentarem bloqueios.