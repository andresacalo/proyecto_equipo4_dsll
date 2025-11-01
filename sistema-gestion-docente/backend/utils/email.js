import nodemailer from "nodemailer";

const crearTransportador = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

const enviarEmail = async ({ para, cc, asunto, mensaje, html }) => {
  try {
    const transportador = crearTransportador();
    const opcionesCorreo = {
      from: `"Sistema de Gestión Docente" <${process.env.EMAIL_USER}>`,
      to: para,
      cc: cc || undefined,
      subject: asunto,
      text: mensaje,
      html: html || mensaje
    };

    const resultado = await transportador.sendMail(opcionesCorreo);
    console.log('Correo enviado:', resultado.messageId);
    return { exito: true, messageId: resultado.messageId };
  } catch (error) {
    console.error('Error al enviar correo:', error);
    return { exito: false, error: error.message };
  }
};

const enviarNotificacion = async ({ docente, incidencia, tipo = 'nueva' }) => {
  if (!docente?.email || !incidencia) return { exito: false, error: "Faltan datos" };

  let asunto = '';
  let mensajeHTML = '';

  switch (tipo) {
    case 'nueva':
      asunto = `Nueva Incidencia - ${incidencia.tipo}`;
      mensajeHTML = generarHTMLNuevaIncidencia(docente, incidencia);
      break;
    case 'actualizada':
      asunto = `Incidencia Actualizada - ${incidencia.tipo}`;
      mensajeHTML = generarHTMLIncidenciaActualizada(docente, incidencia);
      break;
    case 'resuelta':
      asunto = `Incidencia Resuelta - ${incidencia.tipo}`;
      mensajeHTML = generarHTMLIncidenciaResuelta(docente, incidencia);
      break;
    default:
      asunto = `Notificación - ${incidencia.tipo}`;
      mensajeHTML = `<p>Se ha registrado una incidencia.</p>`;
  }

  return await enviarEmail({
    para: docente.email,
    asunto,
    html: mensajeHTML,
    mensaje: `Estimado/a ${docente.nombre}, se ha registrado una incidencia.`
  });
};

const enviarCorreoFalta = async (docenteEmail, adminEmail, asunto, mensajeHTML) => {
  try {
    const resultado = await enviarEmail({
      para: adminEmail,
      cc: docenteEmail,
      asunto,
      html: `
        <!DOCTYPE html>
        <html><head><meta charset="UTF-8"><style>
          body { font-family: Arial; max-width: 600px; margin: auto; padding: 20px; color: #333; }
          .header { background: #d32f2f; color: white; padding: 15px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #fff; padding: 20px; border: 1px solid #ddd; border-top: none; }
          .footer { font-size: 12px; color: #777; text-align: center; margin-top: 20px; }
        </style></head>
        <body>
          <div class="header"><h2>Falta de Asistencia Detectada</h2></div>
          <div class="content">${mensajeHTML}</div>
          <div class="footer">Sistema de Gestión Docente © 2025</div>
        </body></html>
      `,
      mensaje: mensajeHTML.replace(/<[^>]*>/g, '')
    });
    console.log(`Correo de falta enviado a: ${adminEmail}`);
    return resultado;
  } catch (error) {
    console.error('Error enviando correo de falta:', error);
    return { exito: false, error: error.message };
  }
};

// HTML Templates
const generarHTMLNuevaIncidencia = (docente, incidencia) => `
  <p>Estimado/a <strong>${docente.nombre}</strong>,</p>
  <p>Se ha registrado una <strong>nueva incidencia</strong>:</p>
  <ul>
    <li><strong>Tipo:</strong> ${incidencia.tipo}</li>
    <li><strong>Descripción:</strong> ${incidencia.descripcion}</li>
    <li><strong>Fecha:</strong> ${new Date(incidencia.fecha).toLocaleDateString('es-ES')}</li>
  </ul>
  <p>Revise el sistema para más detalles.</p>
`;

const generarHTMLIncidenciaActualizada = (docente, incidencia) => `
  <p>Estimado/a <strong>${docente.nombre}</strong>,</p>
  <p>Una incidencia ha sido <strong>actualizada</strong>:</p>
  <ul><li><strong>Estado:</strong> ${incidencia.estado}</li></ul>
`;

const generarHTMLIncidenciaResuelta = (docente, incidencia) => `
  <p>Estimado/a <strong>${docente.nombre}</strong>,</p>
  <p>La incidencia ha sido <strong>resuelta</strong>.</p>
  <p>Gracias por su atención.</p>
`;

export default {
  enviarEmail,
  enviarNotificacion,
  enviarCorreoFalta,
  generarHTMLNuevaIncidencia,
  generarHTMLIncidenciaActualizada,
  generarHTMLIncidenciaResuelta
};