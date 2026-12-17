const mysql = require('mysql');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',      // sesuaikan dengan username mysql masing-masing
  password: '',      // sesuaikan dengan password mysql masing-masing
  database: 'db_ecommerce',
});

db.getConnection((err, conn) => {
  if (err) {
    console.error('Error connecting to MySQL database:', err);
  } else {
    console.log('Connected to MySQL database');
    conn.release();
  }
});

module.exports = db;
