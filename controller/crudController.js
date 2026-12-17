const db = require('../config/db');

// Membuat 5 fungsi controller standar (CRUD) untuk satu tabel
// table  : nama tabel
// pk     : nama primary key
// fields : kolom yang boleh diisi (selain primary key)
// select : kolom yang ditampilkan saat GET (default semua)
function createController(table, pk, fields, select = '*') {
  const ambilData = (body) => {
    const data = {};
    fields.forEach((f) => {
      if (body[f] !== undefined) data[f] = body[f];
    });
    return data;
  };

  const getAll = (req, res) => {
    db.query(`SELECT ${select} FROM ${table}`, (error, results) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      res.json(results);
    });
  };

  const getOne = (req, res) => {
    db.query(`SELECT ${select} FROM ${table} WHERE ${pk} = ?`, [req.params.id], (error, results) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      if (results.length === 0) {
        return res.status(404).json({ message: `${table} not found` });
      }
      res.json(results[0]);
    });
  };

  const create = (req, res) => {
    const data = ambilData(req.body);
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: 'Data tidak boleh kosong' });
    }
    db.query(`INSERT INTO ${table} SET ?`, data, (error, result) => {
      if (error) {
        if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Data sudah ada' });
        if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Data relasi tidak ditemukan' });
        if (error.code === 'ER_NO_DEFAULT_FOR_FIELD' || error.code === 'ER_BAD_NULL_ERROR') {
          return res.status(400).json({ message: 'Ada kolom wajib yang belum diisi' });
        }
        console.error(error);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      res.status(201).json({ message: `${table} berhasil ditambahkan`, id: result.insertId });
    });
  };

  const update = (req, res) => {
    const data = ambilData(req.body);
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: 'Data tidak boleh kosong' });
    }
    db.query(`UPDATE ${table} SET ? WHERE ${pk} = ?`, [data, req.params.id], (error, result) => {
      if (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'Data relasi tidak ditemukan' });
        console.error(error);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: `${table} not found` });
      }
      res.json({ message: `${table} berhasil diupdate` });
    });
  };

  const remove = (req, res) => {
    db.query(`DELETE FROM ${table} WHERE ${pk} = ?`, [req.params.id], (error, result) => {
      if (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
          return res.status(409).json({ message: 'Data masih dipakai di tabel lain, tidak bisa dihapus' });
        }
        console.error(error);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: `${table} not found` });
      }
      res.json({ message: `${table} berhasil dihapus` });
    });
  };

  return { getAll, getOne, create, update, remove };
}

module.exports = createController;
