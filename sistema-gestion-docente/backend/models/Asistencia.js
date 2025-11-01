import mongoose from "mongoose";

const AsistenciaSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String },
  fecha: { type: Date, default: Date.now },
  horaEntrada: { type: String },
  horaSalida: { type: String },
  observaciones: { type: String },
});

export default mongoose.model("Asistencia", AsistenciaSchema);
