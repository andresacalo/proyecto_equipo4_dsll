import Notificacion from "../models/Notificacion.js";

// ✅ Servicio para crear una nueva notificación
export const crearNotificacion = async (destinatario, asunto, mensaje) => {
  try {
    const notificacion = new Notificacion({
      destinatario,
      asunto,
      mensaje,
      fecha: new Date(),
    });
    await notificacion.save();
    console.log("📩 Notificación registrada:", asunto);
  } catch (error) {
    console.error("❌ Error al guardar notificación:", error);
  }
};
