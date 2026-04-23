---
name: developer-architect
description: 'Skill especializada em arquitetura de software e design de sistemas. Use para planejar projetos, escolher tecnologias, definir padrões e criar documentação técnica.'
---

# Developer Architect Skill

## Quando Usar

Ative esta skill quando o usuário:

- Pedir para planejar a estrutura de um projeto
- Questionar qual tecnologia/framework usar
- Precisar definir padrões de código ou convenções
- Quiser criar documentação técnica
- Solicitar revisão de arquitetura existente
- Precisar decidir entre diferentes abordagens técnicas

## Princípios de Arquitetura

### 1. SOLID

- **S**ingle Responsibility - Uma responsabilidade por classe/módulo
- **O**pen/Closed - Aberto para extensão, fechado para modificação
- **L**iskov Substitution - Subtipos devem substituir seus tipos base
- **I**nterface Segregation - Interfaces específicas são melhores
- **D**ependency Inversion - Dependa de abstrações, não de implementações

### 2. Clean Architecture

```
┌─────────────────────────────────┐
│         Presentation            │  ← UI, API, CLI
├─────────────────────────────────┤
│         Application             │  ← Casos de uso
├─────────────────────────────────┤
│          Domain                 │  ← Entidades, regras de negócio
├─────────────────────────────────┤
│        Infrastructure           │  ← Database, External APIs
└─────────────────────────────────┘
```

### 3. Padrões de Projeto Comuns

#### Criacionais

- Factory Method - Criação sem especificar classe concreta
- Singleton - Uma única instância global
- Builder - Construção passo a passo

#### Estruturais

- Adapter - Compatibilizar interfaces incompatíveis
- Decorator - Adicionar responsabilidades dinamicamente
- Facade - Interface simplificada para subsistema complexo

#### Comportamentais

- Observer - Notificar mudanças para interessados
- Strategy - Trocar algoritmos em tempo de execução
- Command - Encapsular requests como objetos

## Decisões Arquiteturais

### Frontend

- **SPA**: React, Vue, Angular para apps interativos
- **SSR**: Next.js, Nuxt para SEO e performance inicial
- **Static**: Gatsby, Astro para sites de conteúdo

### Backend

- **Monolito**: Simples, fácil deploy, bom para começar
- **Microserviços**: Escalabilidade, times independentes
- **Serverless**: Custo variável, escala automática

### Banco de Dados

- **Relacional**: PostgreSQL, MySQL (dados estruturados, transações)
- **NoSQL**: MongoDB, DynamoDB (dados flexíveis, escala horizontal)
- **Cache**: Redis, Memcached (performance, sessões)

## Documentação Técnica

### Estrutura de README

```markdown
# Nome do Projeto

## Descrição

O que faz e por que existe

## Instalação

Como configurar ambiente local

## Uso

Exemplos práticos

## Arquitetura

Diagramas e explicações

## Contribuindo

Guidelines para desenvolvedores

## Licença

Tipo de licença
```

### ADR (Architecture Decision Record)

```markdown
# ADR-001: Escolha do Banco de Dados

## Contexto

Precisamos armazenar dados de usuário de forma persistente

## Decisão

Usar PostgreSQL

## Consequências

- ✅ ACID compliance
- ✅ Maturidade e comunidade
- ❌ Escala vertical necessária
```

## Checklist de Revisão

- [ ] Separação de responsabilidades clara
- [ ] Testabilidade considerada
- [ ] Segurança avaliada (auth, validação, encryption)
- [ ] Performance pensada (cache, índices, lazy loading)
- [ ] Escalabilidade prevista (horizontal/vertical)
- [ ] Monitoramento e logging planejados
- [ ] Deploy e rollback definidos
