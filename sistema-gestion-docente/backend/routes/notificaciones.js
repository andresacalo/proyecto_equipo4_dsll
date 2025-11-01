import express from "express";
import Notificacion from "../models/Notificacion.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const notifs = await Notificacion.find().sort({ fecha: -1 });
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;