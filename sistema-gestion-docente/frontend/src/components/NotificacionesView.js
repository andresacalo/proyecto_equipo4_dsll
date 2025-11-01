// src/components/NotificacionesView.js
import React, { useEffect, useState } from "react";
import { API_URL } from "../config.js";

const NotificacionesView = () => {
  const [notificaciones, setNotificaciones] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/notificaciones`)
      .then(res => res.json())
      .then(data => setNotificaciones(data))
      .catch(err => console.error("Error:", err));
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">
        Notificaciones Enviadas
      </h2>
      {notificaciones.length === 0 ? (
        <p className="text-center text-gray-500 py-8 bg-white rounded-lg shadow">
          No hay notificaciones registradas.
        </p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="py-3 px-4 text-left">Fecha</th>
                <th className="py-3 px-4 text-left">Destinatario</th>
                <th className="py-3 px-4 text-left">Asunto</th>
                <th className="py-3 px-4 text-left">Mensaje</th>
              </tr>
            </thead>
            <tbody>
              {notificaciones.map(n => (
                <tr key={n._id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm">{new Date(n.fecha).toLocaleString()}</td>
                  <td className="py-3 px-4 text-sm">{n.destinatario}</td>
                  <td className="py-3 px-4 font-medium">{n.asunto}</td>
                  <td className="py-3 px-4 text-sm" dangerouslySetInnerHTML={{ __html: n.mensaje }}></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default NotificacionesView;
