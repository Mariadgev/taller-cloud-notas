const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// Toma la conexión desde la variable de entorno inyectada por Docker Compose
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cloudnotas';
const PORT = process.env.PORT || 3000;

mongoose.connect(MONGO_URI)
  .then(() => console.log('Conectado exitosamente a MongoDB'))
  .catch(err => console.error('Error conectando a MongoDB:', err));

const NotaSchema = new mongoose.Schema({
  titulo: String,
  contenido: String,
  fecha: { type: Date, default: Date.now }
});

const Nota = mongoose.model('Nota', NotaSchema);

// Consultar todas las notas almacenadas
app.get('/notas', async (req, res) => {
  const notas = await Nota.find();
  res.json(notas);
});

// Crear una nueva nota en la base de datos
app.post('/notas', async (req, res) => {
  const nuevaNota = new Nota(req.body);
  await nuevaNota.save();
  res.status(201).json(nuevaNota);
});

app.listen(PORT, () => {
  console.log(`API CloudNotas escuchando en el puerto ${PORT}`);
});
