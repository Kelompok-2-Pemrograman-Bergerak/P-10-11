const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// =======================
// KONEKSI DATABASE
// =======================
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '12345',
  database: 'db_kampus'
});

db.connect((err) => {
  if (err) {
    console.error('Gagal koneksi ke MySQL:', err);
    return;
  }
  console.log('Backend terkoneksi ke MySQL Laragon!');
});

// =======================
// GET ALL MAHASISWA
// =======================
app.get('/api/mahasiswa', (req, res) => {
  db.query('SELECT * FROM mahasiswa ORDER BY id DESC', (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// =======================
// POST MAHASISWA
// =======================
app.post('/api/mahasiswa', (req, res) => {
  const { nim, nama, jurusan, jenis_kelamin } = req.body;

  // Validasi kosong
  if (!nim || !nama || !jurusan || !jenis_kelamin) {
    return res.status(400).json({ message: 'Semua field wajib diisi!' });
  }

  // Cek NIM duplicate
  db.query('SELECT * FROM mahasiswa WHERE nim=?', [nim], (err, result) => {

    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (result.length > 0) {
      return res.status(400).json({ message: 'NIM sudah terdaftar!' });
    }

    db.query(
      'INSERT INTO mahasiswa (nim, nama, jurusan, jenis_kelamin) VALUES (?, ?, ?, ?)',
      [nim, nama, jurusan, jenis_kelamin],
      (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        res.json({ message: 'Data berhasil ditambahkan' });
      }
    );
  });
});

// =======================
// PUT UPDATE MAHASISWA
// =======================
app.put('/api/mahasiswa/:id', (req, res) => {
  const { id } = req.params;
  const { nim, nama, jurusan, jenis_kelamin } = req.body;

  if (!nim || !nama || !jurusan || !jenis_kelamin) {
    return res.status(400).json({ message: 'Semua field wajib diisi!' });
  }

  // Cek NIM duplicate kecuali dirinya sendiri
  db.query(
    'SELECT * FROM mahasiswa WHERE nim=? AND id!=?',
    [nim, id],
    (err, result) => {

      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (result.length > 0) {
        return res.status(400).json({ message: 'NIM sudah digunakan mahasiswa lain!' });
      }

      db.query(
        'UPDATE mahasiswa SET nim=?, nama=?, jurusan=?, jenis_kelamin=? WHERE id=?',
        [nim, nama, jurusan, jenis_kelamin, id],
        (err) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          res.json({ message: 'Data berhasil diupdate' });
        }
      );
    }
  );
});

// =======================
// DELETE MAHASISWA
// =======================
app.delete('/api/mahasiswa/:id', (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM mahasiswa WHERE id=?', [id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({ message: 'Data berhasil dihapus' });
  });
});

// =======================
app.listen(PORT, () => {
  console.log(`Server CRUD aktif di port ${PORT}`);
});
