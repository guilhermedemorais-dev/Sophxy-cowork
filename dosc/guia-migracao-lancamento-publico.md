# Guia de Migração — Release Privado para Lançamento Público

## Objetivo
Migrar do uso interno (cowork) para distribuição pública sem quebrar compatibilidade da base Hermes e com posicionamento claro da marca Sophxy.

## Fase A — Hardening interno
1. Fechar checklist privado (P0 completo).
2. Congelar escopo de features para primeira release pública.
3. Registrar bugs conhecidos e workaround oficial.

## Fase B — Produto e marca
1. Consolidar naming público: **Sophxy Agent** em superfícies visíveis.
2. Revisar textos de onboarding, README e site.
3. Garantir consistência visual (ícone, título, descrição, screenshots).

## Fase C — Compatibilidade técnica
1. Validar fluxo padrão com OpenAI GPT.
2. Testar fallback de provider sem regressão no fluxo principal.
3. Executar suíte de smoke tests em ambiente limpo.

## Fase D — Compliance OSS
1. Publicar atribuição explícita ao upstream (repo, licença, autores).
2. Revisar LICENSE, NOTICE e menções no README.
3. Evitar substituição cega de nomes em trechos legais.

## Fase E — Operação pública
1. Definir canal de release (tag/versionamento/changelog).
2. Preparar guia "Getting Started" enxuto.
3. Criar fluxo de suporte inicial (issues, FAQ, triagem).

## Critérios de pronto para público
- Fluxo principal estável em ambiente limpo.
- Branding consistente e documentação mínima completa.
- Atribuição OSS e licença revisadas.
- Processo de rollback e versão anterior disponível.

## Riscos principais
- Rebranding incompleto em áreas secundárias.
- Regressão em multi-agent/skills por mudanças de copy/config.
- Confusão de posicionamento entre "CLI" e "Agent" nas superfícies de produto.

## Mitigações
- Rodar auditoria de strings por superfície (README, UI, setup, ajuda).
- Executar smoke test por checkpoint.
- Liberar em ondas: privado → beta fechado → público.