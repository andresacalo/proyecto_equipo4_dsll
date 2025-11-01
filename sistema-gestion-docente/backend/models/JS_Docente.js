import mongoose from "mongoose";

const DocenteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  telefono: String,
  asignatura: String,
  estado: { type: String, default: "activo" },
  ultimaAsistencia: Date,
});

export default mongoose.model("JS_Docente", DocenteSchema);