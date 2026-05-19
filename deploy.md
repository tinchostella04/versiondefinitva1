# 🚀 Deploy a Vercel

## Paso 1: Preparar Supabase

1. Crear cuenta en [supabase.com](https://supabase.com)
2. Crear nuevo proyecto
3. Ejecutar en SQL Editor:

```sql
CREATE TABLE kv_store_5cf66d9e (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_kv_key_prefix ON kv_store_5cf66d9e (key text_pattern_ops);
```

4. En Storage → Crear bucket `make-5cf66d9e-photos` (privado)
5. Copiar de Settings → API:
   - Project URL
   - anon public key

## Paso 2: Deploy a Vercel

### Opción A: Desde GitHub

1. Push este repo a GitHub
2. En [vercel.com](https://vercel.com) → Import Project
3. Conectar con GitHub
4. Agregar variables de entorno:
   ```
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-anon-key
   ```
5. Deploy!

### Opción B: Deploy Directo

1. Instalar: `npm i -g vercel`
2. Ejecutar: `vercel`
3. Seguir instrucciones
4. Agregar variables de entorno cuando pregunte

## Paso 3: Deploy Backend

```bash
# Instalar Supabase CLI
brew install supabase/tap/supabase  # Mac
# o
choco install supabase  # Windows

# Deploy
supabase login
supabase link --project-ref tu-proyecto-id
supabase functions deploy server
```

## Paso 4: (Opcional) Mercado Pago

```bash
supabase secrets set MERCADOPAGO_ACCESS_TOKEN=tu-token
```

## ✅ Verificar

- Homepage: `https://tu-proyecto.vercel.app`
- Admin: `https://tu-proyecto.vercel.app/admin`
- Catálogo: `https://tu-proyecto.vercel.app/vehiculos`

¡Listo! 🎉
