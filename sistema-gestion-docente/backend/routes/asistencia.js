import express from "express";
import JS_Docente from "../models/JS_Docente.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { docenteId } = req.body;
    const docente = await JS_Docente.findById(docenteId);
    if (!docente) return res.status(404).json({ error: "Docente no encontrado" });

    docente.ultimaAsistencia = new Date();
    await docente.save();

    res.json({ message: "Asistencia registrada", docente });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
