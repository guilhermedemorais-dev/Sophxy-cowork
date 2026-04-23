#!/bin/bash
# Script para verificar linting do projeto

echo "🔍 Verificando linting..."

# Detectar gerenciador de pacotes
if command -v bun &> /dev/null; then
    PKG_MANAGER="bun"
elif command -v npm &> /dev/null; then
    PKG_MANAGER="npm"
elif command -v yarn &> /dev/null; then
    PKG_MANAGER="yarn"
else
    echo "❌ Nenhum gerenciador de pacotes encontrado"
    exit 1
fi

# Verificar se existe script de lint
if grep -q "lint" package.json 2>/dev/null; then
    echo "✅ Script de lint encontrado, executando..."
    $PKG_MANAGER run lint
else
    echo "⚠️  Nenhum script de lint encontrado no package.json"
    exit 0
fi
