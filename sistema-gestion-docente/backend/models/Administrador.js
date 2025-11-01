const mongoose = require('mongoose');

const administradorSchema = new mongoose.Schema({
  usuario: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  nombre: String,
  email: String,
  rol: { type: String, default: 'Administrador' },
  activo: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Administrador', administradorSchema);
