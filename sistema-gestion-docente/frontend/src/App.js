// src/App.js
import React, { useState, useEffect } from 'react';
import './App.css';
import { API_URL } from './config.js';

function App() {
  const [docentes, setDocentes] = useState([]);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [asignatura, setAsignatura] = useState('');
  const [estado, setEstado] = useState('activo');
  const [editId, setEditId] = useState(null);

  const API = `${API_URL}/docentes`;


  const cargarDocentes = async () => {
    try {
      console.log("Cargando desde:", API);
      const res = await fetch(API);
      console.log("Respuesta GET:", res.status);

      if (!res.ok) throw new Error(`Error ${res.status}`);

      const data = await res.json();
      console.log("Docentes recibidos:", data);
      setDocentes(data);
    } catch (err) {
      console.error("Error al cargar:", err);
      alert("No se pudo conectar al backend: " + err.message);
    }
  };

  useEffect(() => {
    cargarDocentes();
  }, []);

  
  const guardarDocente = async (e) => {
    e.preventDefault();

    if (!nombre || !email) {
      alert("Nombre y email son obligatorios");
      return;
    }

    const docente = { nombre, email, telefono, asignatura, estado };
    const url = editId ? `${API}/${editId}` : API;
    const method = editId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docente)
      });

      console.log("Respuesta del backend:", res.status, res.statusText);

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || `Error ${res.status}`);
      }

      const data = await res.json();
      console.log("Docente guardado:", data);

      limpiar();
      cargarDocentes();
    } catch (err) {
      console.error("Error completo:", err);
      alert("ERROR: " + err.message);
    }
  };

  const editar = (d) => {
    setNombre(d.nombre);
    setEmail(d.email);
    setTelefono(d.telefono);
    setAsignatura(d.asignatura);
    setEstado(d.estado);
    setEditId(d._id);
  };

  const eliminar = (id) => {
    if (window.confirm('¿Eliminar este docente?')) {
      fetch(`${API}/${id}`, { method: 'DELETE' })
        .then(() => cargarDocentes())
        .catch(() => alert('Error al eliminar'));
    }
  };

  const limpiar = () => {
    setNombre('');
    setEmail('');
    setTelefono('');
    setAsignatura('');
    setEstado('activo');
    setEditId(null);
  };

  const reportarFalta = (docenteId) => {
    const docente = docentes.find(d => d._id === docenteId);
    if (!docente) return;

    if (window.confirm(`¿Marcar a ${docente.nombre} como FALTÓ hoy?`)) {
      fetch(`${API_URL}/test/falta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: docente.email })
      })
        .then(res => res.json())
        .then(data => alert(data.message || 'Falta registrada'))
        .catch(() => alert('Error al reportar'));
    }
  };

  return (
    <div className="App">
      <h1>
        Gestión de Docentes | 
        <a href="/notificaciones" style={{ fontSize: '16px', marginLeft: '10px', color: '#3498db' }}>
          Ver Notificaciones
        </a>
      </h1>

      <div className="form">
        <form onSubmit={guardarDocente}>
          <div>
            <input placeholder="Nombre" value={nombre} onChange={e => setNombre(e.target.value)} required />
            <input type="email" placeholder="Email (obligatorio)" value={email} onChange={e => setEmail(e.target.value)} required />
            <input placeholder="Teléfono" value={telefono} onChange={e => setTelefono(e.target.value)} />
            <input placeholder="Asignatura" value={asignatura} onChange={e => setAsignatura(e.target.value)} />
            <select value={estado} onChange={e => setEstado(e.target.value)}>
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
          <button type="submit">{editId ? 'Actualizar' : 'Agregar'}</button>
          {editId && <button type="button" onClick={limpiar}>Cancelar</button>}
        </form>
      </div>

      <div className="lista">
        {docentes.length === 0 ? (
          <p>No hay docentes registrados</p>
        ) : (
          docentes.map(d => (
            <div key={d._id} className="docente">
              <strong>{d.nombre}</strong> - {d.asignatura}<br />
              <small>{d.email} | {d.telefono}</small>
              <small style={{
                marginLeft: '12px',
                color: d.estado === 'activo' ? '#27ae60' : '#95a5a6',
                fontWeight: 'bold',
                fontSize: '11px'
              }}>
                ● {d.estado.toUpperCase()}
              </small>

              <div>
                <button onClick={() => editar(d)}>Editar</button>
                <button onClick={() => eliminar(d._id)}>Eliminar</button>
                {d.estado === 'activo' && (
                  <button 
                    onClick={() => reportarFalta(d._id)}
                    style={{ background: '#e74c3c', color: 'white', padding: '7px 12px', borderRadius: '6px', fontWeight: 'bold' }}
                  >
                    Faltó
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;