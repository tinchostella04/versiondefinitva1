#!/bin/bash

clear
echo "╔══════════════════════════════════════════════════════════╗"
echo "║                                                          ║"
echo "║        🚀 SUBIR A GITHUB - AUTOMÁTICO                    ║"
echo "║                                                          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

# Verificar si ya hay un repositorio Git
if [ -d ".git" ]; then
    echo "⚠️  Ya existe un repositorio Git en esta carpeta"
    echo ""
    echo "¿Quieres reiniciar desde cero? (s/n)"
    read -r response
    if [[ "$response" == "s" || "$response" == "S" ]]; then
        rm -rf .git
        echo "✅ Repositorio reiniciado"
        echo ""
    else
        echo "❌ Operación cancelada"
        exit 0
    fi
fi

# Pedir usuario de GitHub
echo "📝 Ingresa tu usuario de GitHub:"
read -r GITHUB_USER

if [ -z "$GITHUB_USER" ]; then
    echo "❌ Error: El usuario no puede estar vacío"
    exit 1
fi

# Pedir nombre del repositorio
echo ""
echo "📝 Nombre del repositorio (presiona Enter para usar 'tu-futuro-auto'):"
read -r REPO_NAME

# Usar nombre por defecto si está vacío
if [ -z "$REPO_NAME" ]; then
    REPO_NAME="tu-futuro-auto"
fi

echo ""
echo "════════════════════════════════════════════════════════"
echo "  Configuración:"
echo "  • Usuario GitHub: $GITHUB_USER"
echo "  • Repositorio: $REPO_NAME"
echo "════════════════════════════════════════════════════════"
echo ""

# Confirmar
echo "¿Es correcto? (s/n)"
read -r confirm
if [[ "$confirm" != "s" && "$confirm" != "S" ]]; then
    echo "❌ Operación cancelada"
    exit 0
fi

echo ""
echo "🔧 Inicializando Git..."
git init
if [ $? -ne 0 ]; then
    echo "❌ Error al inicializar Git"
    exit 1
fi
echo "✅ Git inicializado"

echo ""
echo "📦 Agregando archivos..."
git add .
if [ $? -ne 0 ]; then
    echo "❌ Error al agregar archivos"
    exit 1
fi
echo "✅ Archivos agregados"

echo ""
echo "💾 Creando commit..."
git commit -m "Initial commit: Tu Futuro Auto"
if [ $? -ne 0 ]; then
    echo "❌ Error al crear commit"
    exit 1
fi
echo "✅ Commit creado"

echo ""
echo "🔗 Conectando con GitHub..."
git remote add origin "https://github.com/$GITHUB_USER/$REPO_NAME.git"
if [ $? -ne 0 ]; then
    echo "❌ Error al conectar con GitHub"
    echo "   Verifica que el repositorio exista en GitHub"
    exit 1
fi
echo "✅ Conectado con GitHub"

echo ""
echo "📤 Configurando rama principal..."
git branch -M main
echo "✅ Rama configurada"

echo ""
echo "🚀 Subiendo código a GitHub..."
echo "   (Esto puede tardar unos segundos...)"
echo ""

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "╔══════════════════════════════════════════════════════════╗"
    echo "║                                                          ║"
    echo "║              ✅ ¡CÓDIGO SUBIDO A GITHUB!                  ║"
    echo "║                                                          ║"
    echo "╚══════════════════════════════════════════════════════════╝"
    echo ""
    echo "🌐 Tu repositorio:"
    echo "   https://github.com/$GITHUB_USER/$REPO_NAME"
    echo ""
    echo "📋 Próximos pasos:"
    echo "   1. Ir a https://vercel.com"
    echo "   2. Import Git Repository"
    echo "   3. Seleccionar $REPO_NAME"
    echo "   4. Agregar variables de entorno"
    echo "   5. Deploy!"
    echo ""
else
    echo ""
    echo "❌ Error al subir el código"
    echo ""
    echo "Posibles causas:"
    echo "  • El repositorio no existe en GitHub"
    echo "  • El nombre de usuario es incorrecto"
    echo "  • No tienes permisos"
    echo ""
    echo "Solución:"
    echo "  1. Crea el repositorio en https://github.com/new"
    echo "  2. Nombre: $REPO_NAME"
    echo "  3. NO marques 'Add README file'"
    echo "  4. Ejecuta este script de nuevo"
    echo ""
fi

