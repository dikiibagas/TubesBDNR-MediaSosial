const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Nusantara Connect API!',
    database: 'nusantara_connect'
  });
});

module.exports = app;