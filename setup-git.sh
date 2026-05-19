#!/bin/bash

echo "🚀 Tu Futuro Auto - Setup de Git"
echo "=================================="
echo ""

# Verificar si ya existe .git
if [ -d ".git" ]; then
  echo "⚠️  Git ya está inicializado"
  echo "¿Quieres reiniciar? (s/n)"
  read -r response
  if [[ "$response" == "s" ]]; then
    rm -rf .git
    echo "✅ Git reiniciado"
  else
    echo "❌ Cancelado"
    exit 0
  fi
fi

# Inicializar Git
echo ""
echo "📦 Inicializando Git..."
git init
git add .
git commit -m "Initial commit: Tu Futuro Auto"
echo "✅ Commit inicial creado"

# Pedir usuario de GitHub
echo ""
echo "📝 Ingresa tu usuario de GitHub:"
read -r github_user

# Pedir nombre del repositorio
echo ""
echo "📝 Ingresa el nombre del repositorio (default: tu-futuro-auto):"
read -r repo_name
repo_name=${repo_name:-tu-futuro-auto}

# Conectar con GitHub
echo ""
echo "🔗 Conectando con GitHub..."
git remote add origin "https://github.com/$github_user/$repo_name.git"
git branch -M main

echo ""
echo "✅ Git configurado!"
echo ""
echo "📋 Próximo paso:"
echo "   1. Crear repositorio en GitHub: https://github.com/new"
echo "   2. Nombre: $repo_name"
echo "   3. NO marcar 'Add README'"
echo "   4. Ejecutar: git push -u origin main"
echo ""
echo "🌐 Luego deploy en Vercel: https://vercel.com"

