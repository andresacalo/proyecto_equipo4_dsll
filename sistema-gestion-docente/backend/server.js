import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import cron from "node-cron";

import JS_Docente from "./models/JS_Docente.js";
import Incidencia from "./models/Incidencia.js";
import Notificacion from "./models/Notificacion.js";
import docentesRoutes from "./routes/docentes.js";
import asistenciaRoutes from "./routes/asistencia.js";
import notificacionesRoutes from "./routes/notificaciones.js";
import pkg from "./utils/email.js";
const { enviarCorreoFalta } = pkg;

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Rutas
app.use("/docentes", docentesRoutes);
app.use("/asistencia", asistenciaRoutes);
app.use("/notificaciones", notificacionesRoutes);

// Conexión a MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Conectado a MongoDB"))
  .catch((err) => console.error("Error de conexión a MongoDB:", err));

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

// ================================================
// PRUEBA: CRON CADA 5 MINUTOS (para testing)
// ================================================
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@correo.com";

cron.schedule("*/5 * * * *", async () => {
  console.log("Ejecutando verificación de asistencia automática (cada 5 min)...");

  try {
    const docentes = await JS_Docente.find({ estado: "activo" });
    const hoy = new Date().toISOString().split("T")[0]; // 2025-11-01

    for (const doc of docentes) {
      const ultimaAsistencia = doc.ultimaAsistencia
        ? new Date(doc.ultimaAsistencia).toISOString().split("T")[0]
        : null;

      if (ultimaAsistencia !== hoy) {
        // Crear incidencia
        await Incidencia.create({
          docente: doc._id,
          tipo: "Ausencia",
          descripcion: "No se registró asistencia en el sistema",
          fecha: new Date(),
          estado: "Pendiente",
          espacioClase: "N/A",
        });

        // Mensaje
        const mensaje = `El docente <b>${doc.nombre}</b> no registró asistencia el día <b>${hoy}</b>.`;

        // Enviar correo
        await enviarCorreoFalta(doc.email, ADMIN_EMAIL, "Falta detectada", mensaje);

        // Guardar notificación
        await Notificacion.create({
          destinatario: `${doc.email}, ${ADMIN_EMAIL}`,
          asunto: "Falta detectada",
          mensaje,
          fecha: new Date(),
        });

        console.log(`FALTA DETECTADA: ${doc.nombre} (${doc.email})`);
      } else {
        console.log(`Asistencia OK: ${doc.nombre}`);
      }
    }
  } catch (err) {
    console.error("Error en el CRON automático:", err);
  }
});

// ================================================
// ENDPOINT DE PRUEBA: Forzar una falta manualmente
// ================================================
app.post("/test/falta", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Falta el email del docente" });

    const docente = await JS_Docente.findOne({ email });
    if (!docente) return res.status(404).json({ error: "Docente no encontrado" });

    const hoy = new Date().toISOString().split("T")[0];
    const mensaje = `PRUEBA: El docente <b>${docente.nombre}</b> no registró asistencia el día <b>${hoy}</b>.`;

    await Incidencia.create({
      docente: docente._id,
      tipo: "Ausencia",
      descripcion: "Falta forzada por prueba",
      fecha: new Date(),
      estado: "Pendiente",
    });

    await enviarCorreoFalta(docente.email, ADMIN_EMAIL, "PRUEBA: Falta detectada", mensaje);

    await Notificacion.create({
      destinatario: `${docente.email}, ${ADMIN_EMAIL}`,
      asunto: "PRUEBA: Falta detectada",
      mensaje,
    });

    res.json({ message: "Falta forzada con éxito", docente: docente.nombre });
  } catch (err) {
    console.error("Error en /test/falta:", err);
    res.status(500).json({ error: err.message });
  }
});

// ================================================
// RUTA DE PRUEBA (opcional)
// ================================================
app.get("/", (req, res) => {
  res.json({ message: "Backend del Sistema de Gestión Docente - ¡ACTIVO!" });
});