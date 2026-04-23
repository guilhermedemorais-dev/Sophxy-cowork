# Plano de Evolução — Sophxy CLI (base Hermes)

## Objetivo
Evoluir uma base Hermes para um CLI próprio (Sophxy CLI), com identidade de produto, compatibilidade com múltiplos provedores LLM e trilha para modelo próprio no futuro.

## Escopo atual (fase privada)
- Uso interno no cowork para consolidar modelos/CLIs.
- Rebranding inicial e ajustes de UX.
- Testes e validação contínua antes de lançamento público.

## Estratégia por fases

### Fase 1 — Fundação estável
1. Confirmar baseline da base Hermes no ambiente local.
2. Manter compatibilidade de comandos essenciais (chat, tools, skills, config).
3. Garantir logs, sessão e memória funcionando de ponta a ponta.

### Fase 2 — Camada Sophxy
1. Branding: nome, mensagens, docs e identidade visual.
2. Fluxo de setup simplificado para uso no cowork.
3. Padronização de comandos operacionais do Sophxy CLI.

### Fase 3 — Skills e autoevolução controlada
1. Descoberta de skills (ex.: `find-skills`).
2. Instalação em ambiente de teste.
3. Validação com checklist (funcional + segurança).
4. Promoção para uso estável apenas após aprovação.

### Fase 4 — Abstração de provider/modelo
1. Definir interface única de provedor.
2. Priorizar OpenAI GPT no fluxo padrão.
3. Suportar fallback para outros providers sem quebrar o core.

### Fase 5 — Modelo próprio (futuro)
1. Integrar endpoint compatível (ex.: Llama via servidor OpenAI-compatible).
2. Medir qualidade/custo/latência por perfil de tarefa.
3. Definir política de roteamento entre modelo próprio e externo.

## Critérios de qualidade
- Sem regressão nos fluxos críticos do CLI.
- Mudanças de provider sem impacto no UX principal.
- Skills com versão, teste e rollback.
- Documentação atualizada a cada marco.

## Entregáveis de documentação
- Este plano (`dosc/plano-sophxy-cli.md`).
- Checklist de release privado (`dosc/checklist-release-privado.md`).
- Matriz: “Base Hermes” vs “Camada Sophxy” (`dosc/matriz-base-hermes-vs-camada-sophxy.md`).
- Guia de migração para lançamento público (`dosc/guia-migracao-lancamento-publico.md`).
- Guia de colaboração (`dosc/guia-colaboradores-sophxy.md`).

## Próximo passo sugerido
Executar o checklist privado e atualizar os status da matriz com evidência de validação (build/test/smoke).
