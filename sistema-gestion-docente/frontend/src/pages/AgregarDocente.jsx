import React, { useState, useEffect } from "react";

function AgregarDocente() {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [docentes, setDocentes] = useState([]);

  //  Cargar docentes al iniciar
  useEffect(() => {
    cargarDocentes();
  }, []);

  const cargarDocentes = async () => {
    try {
      const res = await fetch("http://localhost:8080/docentes");
      const data = await res.json();
      setDocentes(data);
    } catch (error) {
      console.error("Error al cargar docentes:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const docente = { nombre, apellido, correo };

    const response = await fetch("http://localhost:8080/docentes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(docente),
    });

    if (response.ok) {
      alert("✅ Docente registrado correctamente");
      setNombre("");
      setApellido("");
      setCorreo("");
      cargarDocentes(); // 🔄 recargar lista
    } else {
      alert("❌ Error al registrar docente");
    }
  };

  return (
    <div style={{ maxWidth: "700px", margin: "50px auto" }}>
      <h2>Agregar Docente</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
        <br />
        <br />

        <input
          type="text"
          placeholder="Apellido"
          value={apellido}
          onChange={(e) => setApellido(e.target.value)}
          required
        />
        <br />
        <br />

        <input
          type="email"
          placeholder="Correo"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          required
        />
        <br />
        <br />

        <button type="submit">Guardar</button>
      </form>

      <hr style={{ margin: "40px 0" }} />

      <h3>📋 Docentes Registrados</h3>
      {docentes.length === 0 ? (
        <p>No hay docentes registrados.</p>
      ) : (
        <table border="1" cellPadding="10" width="100%">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Correo</th>
            </tr>
          </thead>
          <tbody>
            {docentes.map((d) => (
              <tr key={d._id}>
                <td>{d.nombre}</td>
                <td>{d.apellido}</td>
                <td>{d.correo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AgregarDocente;

