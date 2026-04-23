---
name: developer-debugger
description: 'Skill especializada em debugar e resolver erros em código. Use quando o usuário reportar bugs, erros de execução, ou comportamento inesperado.'
---

# Developer Debugger Skill

## Quando Usar

Ative esta skill quando o usuário:

- Reportar um erro ou exception
- Mencionar que algo "não funciona" ou "dá erro"
- Compartilhar stack traces ou logs de erro
- Descrever comportamento inesperado do código
- Pedir ajuda para encontrar bugs

## Processo de Debug

### 1. Reproduzir o Problema

- Peça o código completo ou trecho relevante
- Solicite mensagens de erro exatas
- Entenda o ambiente (SO, versões, dependências)
- Tente reproduzir mentalmente o fluxo

### 2. Identificar a Causa Raiz

- Analise o stack trace de baixo para cima
- Verifique variáveis não definidas
- Procure erros de digitação
- Valide tipos de dados
- Verifique condições de corrida

### 3. Propor Solução

- Explique a causa do erro
- Forneça o código corrigido
- Mostre o que mudou e por quê
- Sugira como prevenir no futuro

### 4. Boas Práticas de Debug

- Use logs estratégicos
- Isole o problema (dividir para conquistar)
- Teste hipóteses uma a uma
- Verifique a solução em diferentes cenários

## Erros Comuns

### JavaScript/TypeScript

- `undefined is not a function` → Verifique se método existe
- `Cannot read property of null` → Valide existência antes de acessar
- Promises não tratadas → Use try/catch ou .catch()

### Python

- `ImportError` → Verifique se pacote está instalado
- `IndentationError` → Python é sensível a indentação
- `KeyError` → Use .get() com valor padrão

### Git

- Conflitos de merge → Resolva manualmente
- Commit perdido → Use reflog para recuperar

## Ferramentas de Debug

```bash
# Node.js - debug com inspect
node --inspect script.js

# Python - debug com pdb
python -m pdb script.py

# Ver logs em tempo real
tail -f logs/app.log
```
