// Autenticación con JWT para las rutas /api.
const jwt = require('jsonwebtoken');

function secreto() {
  const s = process.env.JWT_SECRET || process.env.SECRET_KEY;
  if (s) return s;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Define JWT_SECRET en las variables de entorno.');
  }
  return 'clave-solo-para-desarrollo-local';
}

function firmarToken(usuario) {
  return jwt.sign(
    { id_usuario: usuario.id_usuario, email: usuario.email, rol: usuario.rol },
    secreto(),
    { expiresIn: '8h' }
  );
}

/** Devuelve el usuario del token "Authorization: Bearer ..." o null. */
function usuarioDesdeRequest(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return null;
  try {
    return jwt.verify(token, secreto());
  } catch {
    return null;
  }
}

/** Responde 401/403 y devuelve null si no hay sesión válida (o rol requerido). */
function requerirUsuario(req, res, rol) {
  const usuario = usuarioDesdeRequest(req);
  if (!usuario) {
    res.status(401).json({ success: false, message: 'Inicia sesión para continuar.' });
    return null;
  }
  if (rol && usuario.rol !== rol) {
    res.status(403).json({ success: false, message: 'No tienes permiso para esta acción.' });
    return null;
  }
  return usuario;
}

module.exports = { firmarToken, usuarioDesdeRequest, requerirUsuario };
