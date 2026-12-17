const express = require('express');
const logging = require('./middleware/logging');

const app = express();
const PORT = 3000;

app.use(logging);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API E-Commerce berjalan' });
});

app.use('/pelanggan', require('./router/pelangganRouter'));
app.use('/kategori', require('./router/kategoriRouter'));
app.use('/produk', require('./router/produkRouter'));
app.use('/pesanan', require('./router/pesananRouter'));
app.use('/pembayaran', require('./router/pembayaranRouter'));

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});