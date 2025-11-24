require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

// Inisialisasi App
const app = express();
const port = process.env.PORT || 3001;

// Middleware
// CORS penting agar PWA Anda (beda domain) bisa akses API ini
app.use(cors()); 
app.use(express.json());

// Koneksi ke Supabase
// Pastikan .env sudah diisi dengan benar
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// --- ROUTES / ENDPOINTS ---

// 1. Health Check (Cek apakah server jalan)
app.get('/', (req, res) => {
  res.send('Backend API Pojok Baca is Running! 🚀');
});

// 2. GET Categories (Untuk Halaman List Kategori)
// Mengambil semua data dari tabel 'categories'
app.get('/api/categories', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('id', { ascending: true });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. GET Books (Bisa Filter Kategori)
// Contoh: /api/books (Semua buku)
// Contoh: /api/books?cat_id=1 (Buku kategori ID 1 saja)
app.get('/api/books', async (req, res) => {
  const { cat_id } = req.query;

  try {
    // Kita select '*' dari books, DAN join ambil kolom 'name' dari tabel 'categories'
    // Ini berguna agar di frontend kita tahu buku ini kategorinya apa (textnya)
    let query = supabase
      .from('books')
      .select('*, categories(name)');

    // Jika ada parameter ?cat_id= di URL, tambahkan filter
    if (cat_id) {
      query = query.eq('category_id', cat_id);
    }

    const { data, error } = await query;

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. GET Book Detail (Untuk Halaman Detail Buku)
// Mengambil 1 buku berdasarkan ID
app.get('/api/books/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const { data, error } = await supabase
      .from('books')
      .select('*, categories(name, image_url)') // Ambil juga detail kategorinya
      .eq('id', id)
      .single(); // .single() agar returnnya Object {}, bukan Array [{}]

    if (error) throw error;
    if (!data) return res.status(404).json({ error: "Buku tidak ditemukan" });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. GET Profile (Untuk Halaman About/Profile)
// Mengambil data mahasiswa
app.get('/api/profile', async (req, res) => {
  try {
    // Kita ambil 1 data saja karena profilnya cuma satu
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .limit(1)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Jalankan Server ---
// Logika ini agar bisa jalan di Local (node index.js) DAN di Vercel
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
  });
}

// Export app diperlukan untuk Vercel Serverless Function
module.exports = app;