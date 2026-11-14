// Registro e inicio de sesión. POST { mode: 'login' | 'register', email, password, name? }
const { sequelize } = require('../../db');
const { QueryTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { firmarToken } = require('../../lib/auth');

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Método no permitido.' });
  }
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const name = String(req.body?.name || '').trim();
  const mode = req.body?.mode;

  if (!email || !password || !mode) {
    return res.status(400).json({ success: false, message: 'Completa el correo y la contraseña.' });
  }

  try {
    if (mode === 'register') {
      if (!EMAIL_VALIDO.test(email)) {
        return res.status(400).json({ success: false, message: 'El correo no es válido.' });
      }
      if (password.length < 8) {
        return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 8 caracteres.' });
      }
      const [existe] = await sequelize.query('SELECT id_usuario FROM usuarios WHERE email = ?', {
        replacements: [email], type: QueryTypes.SELECT,
      });
      if (existe) {
        return res.status(400).json({ success: false, message: 'Ese correo ya está registrado.' });
      }
      const hash = await bcrypt.hash(password, 10);
      const [id_usuario] = await sequelize.query(
        'INSERT INTO usuarios (nombre, email, `contraseña`, rol) VALUES (?, ?, ?, ?)',
        { replacements: [name || null, email, hash, 'cliente'], type: QueryTypes.INSERT }
      );
      return res.status(201).json({ success: true, message: 'Cuenta creada. Ya puedes iniciar sesión.', id_usuario });
    }

    if (mode === 'login') {
      const [usuario] = await sequelize.query(
        'SELECT id_usuario, nombre, email, `contraseña` AS hash, rol FROM usuarios WHERE email = ?',
        { replacements: [email], type: QueryTypes.SELECT }
      );
      // Mismo mensaje en ambos casos para no revelar qué correos existen
      if (!usuario || !(await bcrypt.compare(password, usuario.hash))) {
        return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos.' });
      }
      const datos = { id_usuario: usuario.id_usuario, email: usuario.email, nombre: usuario.nombre, rol: usuario.rol };
      return res.status(200).json({ success: true, message: 'Inicio de sesión exitoso', token: firmarToken(datos), usuario: datos, id_usuario: datos.id_usuario });
    }

    return res.status(400).json({ success: false, message: 'Modo no válido.' });
  } catch (error) {
    console.error('Error en /api/login:', error.message);
    return res.status(500).json({ success: false, message: 'Error en el servidor. Revisa la conexión a la base de datos.' });
  }
}
