import mongoose from "mongoose";

const NotificacionSchema = new mongoose.Schema({
  destinatario: { type: String, required: true },
  asunto: { type: String, required: true },
  mensaje: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
});

export default mongoose.model("Notificacion", NotificacionSchema);
