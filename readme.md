# 🚗 Tu Futuro Auto

Plataforma web para vender vehículos con marketing profesional incluido.

## 🚀 Deploy Rápido a Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/tu-usuario/tu-futuro-auto)

### Pasos:

1. **Click en "Deploy to Vercel"** arriba
2. **Configurar variables de entorno** (ver abajo)
3. **Deploy!** - Tu sitio estará en `https://tu-proyecto.vercel.app`

## 🔧 Variables de Entorno

En Vercel, configura estas 2 variables:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

### Obtener credenciales de Supabase:

1. Crear cuenta en [supabase.com](https://supabase.com)
2. Crear nuevo proyecto
3. Ir a Settings → API → Copiar URL y anon key
4. Ejecutar este SQL en SQL Editor:

```sql
CREATE TABLE kv_store_5cf66d9e (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_kv_key_prefix ON kv_store_5cf66d9e (key text_pattern_ops);
```

5. Crear bucket en Storage: `make-5cf66d9e-photos` (privado)

6. Deployar Edge Functions:

```bash
supabase login
supabase link --project-ref tu-proyecto-id
supabase functions deploy server
```

## 📱 Funcionalidades

- 📸 Publicación de vehículos con fotos y videos
- 💳 Integración con Mercado Pago
- 🎛️ Panel de administración completo
- ✏️ Creación manual de publicaciones
- 🔍 Catálogo público responsive
- 👁️ Sistema de publicar/despublicar

## 🛠️ Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS v4
- Supabase (Backend + Storage)
- React Router v7
- Lucide Icons

## 💻 Desarrollo Local

```bash
# Instalar dependencias
pnpm install
# o
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de Supabase

# Ejecutar en desarrollo
pnpm dev
# o
npm run dev
```

## 📁 Estructura

```
src/
├── app/
│   ├── components/
│   │   ├── Home.tsx              # Página principal
│   │   ├── Vehicles.tsx          # Catálogo público
│   │   ├── PublishForm.tsx       # Formulario de publicación
│   │   ├── Admin.tsx             # Panel admin
│   │   └── CreateVehicle.tsx     # Crear vehículo manual
│   ├── App.tsx
│   └── routes.ts
└── styles/

supabase/
└── functions/
    └── server/
        ├── index.tsx             # API principal
        └── mercadopago.tsx       # Pagos
```

## 🌐 URLs del Sitio

- `/` - Homepage
- `/vehiculos` - Catálogo público
- `/publicar` - Formulario de publicación
- `/admin` - Panel de administración
- `/admin/crear-vehiculo` - Crear vehículo manual

## 💳 Planes de Servicio

- **Básico**: ARS 50,000 - 5 fotos, 30 días
- **Pro**: ARS 90,000 - 10 fotos + video, 45 días
- **Elite**: ARS 150,000 - 15 fotos + video + ads, 60 días

## 📞 Contacto

- Email: info@tufuturoauto.com
- Tel: +54 9 341 321 5119

## 📄 Licencia

Copyright © 2026 Tu Futuro Auto
