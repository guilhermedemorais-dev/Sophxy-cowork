#!/bin/bash
# Script para executar tests do projeto

echo "🧪 Executando tests..."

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

# Verificar se existe script de test
if grep -q "test" package.json 2>/dev/null; then
    echo "✅ Script de test encontrado, executando..."
    $PKG_MANAGER test
else
    echo "⚠️  Nenhum script de test encontrado no package.json"
    exit 0
fi
