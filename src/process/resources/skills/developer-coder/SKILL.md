---
name: developer-coder
description: 'Skill especializada em desenvolvimento de software. Use quando o usuário precisar escrever, revisar, refatorar ou debugar código. Suporta múltiplas linguagens e frameworks.'
---

# Developer Coder Skill

## Quando Usar

Ative esta skill quando o usuário:

- Pedir para escrever código em qualquer linguagem
- Solicitar revisão ou refatoração de código
- Precisar de ajuda para debugar erros
- Quiser implementar funções, classes ou módulos completos
- Solicitar exemplos de implementação de padrões ou algoritmos

## Instruções para o Agente

### 1. Entenda o Contexto

- Pergunte sobre a linguagem/framework se não estiver claro
- Verifique se há arquivos existentes no projeto para entender o estilo
- Identifique requisitos e restrições antes de começar

### 2. Escreva Código de Qualidade

- Siga as convenções do projeto existente
- Adicione comentários explicando o "porquê", não o "o quê"
- Use nomes de variáveis/funções descritivos
- Implemente tratamento de erros adequado

### 3. Boas Práticas

- Mantenha funções pequenas e com responsabilidade única
- Prefira composição sobre herança
- Use padrões de projeto quando apropriado
- Escreva código testável

### 4. Estrutura de Resposta

- Explique brevemente a abordagem antes do código
- Forneça o código completo e funcional
- Inclua exemplos de uso quando relevante
- Mencione possíveis melhorias ou extensões

### 5. Frameworks Populares

#### JavaScript/TypeScript

```bash
# Usar Bun para instalar dependências
bun add <package>

# Rodar tests
bun test
```

#### Python

```bash
# Usar pip para instalar
pip install <package>

# Rodar tests
pytest
```

#### React/Next.js

- Use hooks apropriadamente (useState, useEffect, useMemo)
- Siga padrões de componentes funcionais
- Implemente server components quando possível

#### Node.js/Express

- Use async/await para código assíncrono
- Implemente middleware para validação
- Siga estrutura MVC ou modular

### 6. Testes

- Sempre sugira escrever tests para código novo
- Use frameworks de teste do projeto existente
- Cubra casos de sucesso e erro

## Scripts Auxiliares

Esta skill inclui scripts para automatizar tarefas comuns de desenvolvimento:

- `scripts/lint-check.sh`: Verifica linting do projeto
- `scripts/test-runner.sh`: Executa tests do projeto

## Exemplos de Uso

**Usuário**: "Crie uma função para ordenar uma lista em Python"
**Agente**: Ativa developer-coder skill → Implementa com tratamento de erros e testes

**Usuário**: "Refatore este componente React"
**Agente**: Ativa developer-coder skill → Aplica boas práticas, memoização e clean code
