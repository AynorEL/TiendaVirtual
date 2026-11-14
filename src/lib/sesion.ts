// Utilidades del navegador para la sesión (token JWT guardado en localStorage).
export type Usuario = { id_usuario: number; email: string; nombre?: string; rol: string };

export function obtenerToken(): string | null {
  try { return localStorage.getItem('token'); } catch { return null; }
}

export function obtenerUsuario(): Usuario | null {
  try {
    const raw = localStorage.getItem('usuario');
    return raw ? (JSON.parse(raw) as Usuario) : null;
  } catch { return null; }
}

export function guardarSesion(token: string, usuario: Usuario) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
  localStorage.setItem('id_usuario', String(usuario.id_usuario));
}

export function cerrarSesion() {
  ['token', 'usuario', 'id_usuario'].forEach((k) => localStorage.removeItem(k));
}

/** fetch que agrega el token. Si el servidor responde 401, cierra la sesión local. */
export async function apiFetch(url: string, opciones: RequestInit = {}) {
  const token = obtenerToken();
  const headers = new Headers(opciones.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (opciones.body && typeof opciones.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(url, { ...opciones, headers });
  if (res.status === 401) cerrarSesion();
  return res;
}
