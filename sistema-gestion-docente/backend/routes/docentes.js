import express from "express";
import JS_Docente from "../models/JS_Docente.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const docentes = await JS_Docente.find();
    res.json(docentes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const nuevo = new JS_Docente(req.body);
    await nuevo.save();
    res.status(201).json(nuevo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const actualizado = await JS_Docente.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(actualizado);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await JS_Docente.findByIdAndDelete(req.params.id);
    res.json({ message: "Docente eliminado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;