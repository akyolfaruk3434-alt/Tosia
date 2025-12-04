import { createClient } from '@supabase/supabase-js';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// PostgreSQL Connection Pool
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Supabase için gerekli
  }
});

// Test connection
pool.on('error', (err) => {
  console.error('🔴 Database Pool Error:', err);
});

pool.on('connect', () => {
  console.log('✅ PostgreSQL Connection Pool oluşturuldu');
});

// Supabase Client (Opsiyonel - Storage ve Auth için)
export let supabase = null;

try {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
    supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_KEY
    );
    console.log('✅ Supabase Client başlatıldı');
  } else {
    console.warn('⚠️  Supabase credentials eksik, client devre dışı bırakıldı');
  }
} catch (error) {
  console.warn('⚠️  Supabase Client başlatılamadı:', error.message);
}

// Database Query Helper
export const query = async (text, params) => {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('✅ SQL Query:', { text, duration });
    return result;
  } catch (error) {
    console.error('❌ Database Error:', error);
    throw error;
  }
};

// Initialize database connection on startup
export const initializeDatabase = async () => {
  try {
    const result = await query('SELECT NOW()');
    console.log('✅ Veritabanı Bağlantısı Başarılı:', result.rows[0]);
    return true;
  } catch (error) {
    console.error('❌ Veritabanı bağlantı hatası:', error.message);
    return false;
  }
};

export default { pool, query, supabase, initializeDatabase };
