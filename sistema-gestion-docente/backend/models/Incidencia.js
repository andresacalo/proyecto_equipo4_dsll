import mongoose from "mongoose";

const IncidenciaSchema = new mongoose.Schema({
  docente: { type: mongoose.Schema.Types.ObjectId, ref: "JS_Docente", required: true },
  tipo: { type: String, required: true },
  descripcion: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  estado: { type: String, default: "Pendiente" },
  espacioClase: String,
  comentarioResolucion: String,
  fechaResolucion: Date,
});

export default mongoose.model("Incidencia", IncidenciaSchema);
