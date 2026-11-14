// Solicitudes de contacto y suscripciones al boletín (área Computación y formulario de contacto).
//  POST { tipo: 'contacto' | 'boletin', nombre?, email, mensaje?, area? } → público
//  GET  → solo administrador
const { sequelize } = require('../../db');
const { QueryTypes } = require('sequelize');
const { requerirUsuario } = require('../../lib/auth');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const corto = (v, n) => String(v ?? '').trim().slice(0, n);

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      if (!requerirUsuario(req, res, 'admin')) return;
      const filas = await sequelize.query('SELECT * FROM solicitudes ORDER BY id_solicitud DESC LIMIT 100', { type: QueryTypes.SELECT });
      return res.status(200).json(filas);
    }
    if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'Método no permitido' });

    const tipo = req.body?.tipo === 'boletin' ? 'boletin' : 'contacto';
    const email = corto(req.body?.email, 120).toLowerCase();
    const nombre = corto(req.body?.nombre, 100);
    const mensaje = corto(req.body?.mensaje, 2000);
    const area = ['computacion', 'agropecuaria', 'general'].includes(req.body?.area) ? req.body.area : 'general';
    if (!EMAIL.test(email)) return res.status(400).json({ success: false, message: 'Escribe un correo válido.' });
    if (tipo === 'contacto' && (!nombre || !mensaje)) {
      return res.status(400).json({ success: false, message: 'Escribe tu nombre y tu mensaje.' });
    }
    await sequelize.query('INSERT INTO solicitudes (tipo, area, nombre, email, mensaje) VALUES (?, ?, ?, ?, ?)',
      { replacements: [tipo, area, nombre || null, email, mensaje || null], type: QueryTypes.INSERT });
    return res.status(201).json({
      success: true,
      message: tipo === 'boletin' ? '¡Listo! Te suscribiste al boletín.' : '¡Gracias! Recibimos tu mensaje y te contactaremos pronto.',
    });
  } catch (error) {
    console.error('Error en /api/solicitudes:', error.message);
    return res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
}
