-- Database E-Commerce
DROP DATABASE IF EXISTS db_ecommerce;
CREATE DATABASE db_ecommerce CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE db_ecommerce;

CREATE TABLE pelanggan (
  id_pelanggan INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  no_hp VARCHAR(20),
  alamat TEXT
);

CREATE TABLE kategori (
  id_kategori INT AUTO_INCREMENT PRIMARY KEY,
  nama_kategori VARCHAR(100) NOT NULL
);

CREATE TABLE produk (
  id_produk INT AUTO_INCREMENT PRIMARY KEY,
  id_kategori INT NOT NULL,
  nama_produk VARCHAR(150) NOT NULL,
  deskripsi TEXT,
  harga DECIMAL(12,2) NOT NULL,
  stok INT NOT NULL DEFAULT 0,
  FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori)
);

CREATE TABLE pesanan (
  id_pesanan INT AUTO_INCREMENT PRIMARY KEY,
  id_pelanggan INT NOT NULL,
  tanggal_pesanan DATETIME DEFAULT CURRENT_TIMESTAMP,
  total_harga DECIMAL(12,2) NOT NULL,
  status ENUM('menunggu','dibayar','dikirim','selesai','dibatalkan') DEFAULT 'menunggu',
  alamat_kirim TEXT NOT NULL,
  FOREIGN KEY (id_pelanggan) REFERENCES pelanggan(id_pelanggan)
);

CREATE TABLE detail_pesanan (
  id_detail INT AUTO_INCREMENT PRIMARY KEY,
  id_pesanan INT NOT NULL,
  id_produk INT NOT NULL,
  jumlah INT NOT NULL,
  harga_satuan DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (id_pesanan) REFERENCES pesanan(id_pesanan),
  FOREIGN KEY (id_produk) REFERENCES produk(id_produk)
);

CREATE TABLE pembayaran (
  id_pembayaran INT AUTO_INCREMENT PRIMARY KEY,
  id_pesanan INT NOT NULL UNIQUE,
  metode VARCHAR(50) NOT NULL,
  jumlah_bayar DECIMAL(12,2) NOT NULL,
  tanggal_bayar DATETIME,
  status ENUM('pending','berhasil','gagal') DEFAULT 'pending',
  FOREIGN KEY (id_pesanan) REFERENCES pesanan(id_pesanan)
);

-- Data contoh
INSERT INTO pelanggan (nama,email,password,no_hp,alamat) VALUES
('Budi Santoso','budi@mail.com','hash123','081234567890','Bandung'),
('Siti Aminah','siti@mail.com','hash456','082345678901','Jakarta');

INSERT INTO kategori (nama_kategori) VALUES ('Elektronik'),('Fashion'),('Buku');

INSERT INTO produk (id_kategori,nama_produk,deskripsi,harga,stok) VALUES
(1,'Headphone Bluetooth','Headphone nirkabel',250000,20),
(2,'Kaos Polos','Kaos katun',75000,50),
(3,'Buku Basis Data','Dasar-dasar basis data',90000,15);

INSERT INTO pesanan (id_pelanggan,total_harga,status,alamat_kirim) VALUES
(1,325000,'dibayar','Bandung'),
(2,90000,'menunggu','Jakarta');

INSERT INTO detail_pesanan (id_pesanan,id_produk,jumlah,harga_satuan) VALUES
(1,1,1,250000),(1,2,1,75000),(2,3,1,90000);

INSERT INTO pembayaran (id_pesanan,metode,jumlah_bayar,tanggal_bayar,status) VALUES
(1,'Transfer Bank',325000,NOW(),'berhasil');
