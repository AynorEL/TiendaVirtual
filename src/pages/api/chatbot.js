// Asistente de la tienda: respuestas por palabras clave, sin servicios externos ni claves de API.
const respuestas = [
  { claves: ['hola', 'buenas', 'buenos'], texto: '¡Hola! Soy el asistente de la tienda. Pregúntame por productos, envíos, pagos o servicios.' },
  { claves: ['envio', 'envío', 'delivery', 'entrega'], texto: 'Hacemos envíos a todo el país. El costo y el tiempo dependen de tu provincia y distrito.' },
  { claves: ['pago', 'pagar', 'yape', 'plin', 'tarjeta'], texto: 'En esta demo el pago es simulado: no se cobra dinero real ni se piden datos de tarjeta.' },
  { claves: ['precio', 'cuesta', 'costo', 'oferta'], texto: 'Puedes ver el precio de cada producto en su tarjeta. Usa el buscador para encontrarlo rápido.' },
  { claves: ['servicio', 'servicios'], texto: 'Tenemos servicios agropecuarios y de computación. Míralos en el menú "Servicios".' },
  { claves: ['carrito', 'comprar', 'compra'], texto: 'Agrega productos con el botón del carrito y luego pulsa "Ir a pagar" para completar el pedido.' },
  { claves: ['gracias'], texto: '¡Con gusto! Si necesitas algo más, aquí estoy.' },
];

const normalizar = (texto) => texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Método no permitido' });
  }
  const mensaje = normalizar(String(req.body?.message ?? ''));
  const encontrada = respuestas.find((r) => r.claves.some((c) => mensaje.includes(normalizar(c))));
  return res.status(200).json({
    message: encontrada ? encontrada.texto : 'No entendí tu consulta. Prueba preguntando por envíos, pagos, precios o servicios.',
  });
}
