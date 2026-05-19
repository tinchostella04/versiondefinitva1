# 🚀 EMPEZAR AQUÍ - Deploy en 10 Minutos

## 📥 PASO 1: Descargar el Proyecto

Ya descargaste este proyecto desde Figma Make ✅

## 🔧 PASO 2: Instalar Dependencias

```bash
npm install
```

## 🗄️ PASO 3: Configurar Supabase (5 min)

### 3.1 Crear cuenta y proyecto
1. Ir a https://supabase.com
2. Sign up (gratis)
3. "New Project" → Nombre: `tufuturoauto`
4. Esperar 2 minutos...

### 3.2 Crear tabla (copiar y pegar)
En Supabase → SQL Editor → New query:

```sql
CREATE TABLE kv_store_5cf66d9e (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_kv_key_prefix ON kv_store_5cf66d9e (key text_pattern_ops);
```

Click "Run" ▶️

### 3.3 Crear bucket para fotos
En Supabase → Storage → "Create bucket":
- Nombre: `make-5cf66d9e-photos`
- ❌ Desmarcar "Public bucket"
- Click "Create"

### 3.4 Copiar credenciales
En Supabase → Settings → API:
- Copiar "Project URL"
- Copiar "anon public" key

## 📦 PASO 4: Subir a GitHub

### 4.1 Crear repositorio en GitHub
1. Ir a https://github.com/new
2. Nombre: `tu-futuro-auto`
3. **NO** marcar "Add README"
4. Click "Create repository"

### 4.2 Ejecutar estos comandos (en orden)

```bash
# Iniciar Git
git init

# Agregar todo
git add .

# Primer commit
git commit -m "Initial commit: Tu Futuro Auto"

# Conectar con GitHub (REEMPLAZAR tu-usuario)
git remote add origin https://github.com/tu-usuario/tu-futuro-auto.git

# Subir
git branch -M main
git push -u origin main
```

## 🌐 PASO 5: Deploy en Vercel

### 5.1 Conectar GitHub con Vercel
1. Ir a https://vercel.com
2. Sign up (con GitHub)
3. "Add New..." → "Project"
4. "Import Git Repository"
5. Seleccionar `tu-futuro-auto`

### 5.2 Configurar variables de entorno
Antes de hacer deploy, agregar estas 2 variables:

```
Name: VITE_SUPABASE_URL
Value: https://tu-proyecto.supabase.co (pegar tu URL)

Name: VITE_SUPABASE_ANON_KEY
Value: eyJhbG... (pegar tu key)
```

### 5.3 Deploy
Click "Deploy" → Esperar 2-3 min → ✅ Listo!

Tu sitio estará en: `https://tu-proyecto.vercel.app`

## 🔧 PASO 6: Deploy del Backend

```bash
# Instalar Supabase CLI
npm install -g supabase

# Login
supabase login

# Conectar (REEMPLAZAR xxxxx con tu project ID)
supabase link --project-ref xxxxx

# Deploy funciones
supabase functions deploy server
```

El project ID está en la URL de Supabase.

## ✅ VERIFICAR

- ✅ https://tu-proyecto.vercel.app
- ✅ https://tu-proyecto.vercel.app/admin
- ✅ https://tu-proyecto.vercel.app/vehiculos

## 🎉 ¡LISTO!

Tu sitio está funcionando. Próximos pasos:
1. Crear primera publicación en `/admin/crear-vehiculo`
2. Publicarla
3. Ver en `/vehiculos`

---

## 🆘 Si algo falla

**Error: "Cannot connect to Supabase"**
→ Verificar variables de entorno en Vercel Settings

**Error al subir fotos**
→ Verificar que el bucket exista y sea privado

**Página en blanco**
→ Ver logs en Vercel → Deployments → Runtime Logs

---

## 📞 Actualizaciones futuras

Cada vez que hagas cambios:

```bash
git add .
git commit -m "Descripción del cambio"
git push
```

Vercel hace deploy automático! 🚀
