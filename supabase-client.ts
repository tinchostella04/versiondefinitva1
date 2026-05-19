import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '/utils/supabase/info.tsx';

// Crear el cliente de Supabase
const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseAnonKey = publicAnonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Función helper para verificar la conexión
export async function testConnection() {
  try {
    const { data, error } = await supabase
      .from('kv_store_5cf66d9e')
      .select('*')
      .limit(1);

    if (error) {
      console.error('Error al conectar con Supabase:', error);
      return { success: false, error };
    }

    console.log('✓ Conexión con Supabase exitosa');
    return { success: true, data };
  } catch (error) {
    console.error('Error al conectar con Supabase:', error);
    return { success: false, error };
  }
}
