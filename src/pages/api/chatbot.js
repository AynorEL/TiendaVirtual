// Asistente de la tienda (AgroBot). Responde con reglas y con datos reales del catálogo.
// Antes llamaba a una API externa con una clave privada escrita en el código; se retiró.
const { sequelize } = require('../../db');
const { QueryTypes } = require('sequelize');

const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Método no permitido' });
  const pregunta = normalizar(String(req.body?.message || '')).slice(0, 300);
  if (!pregunta.trim()) return res.status(400).json({ message: 'Escribe tu pregunta.' });

  try {
    if (/hola|buenas|buenos/.test(pregunta)) {
      return res.json({ message: '¡Hola! Puedo decirte precios, stock, formas de pago o cómo hacer tu pedido. 🌱' });
    }
    if (/pago|pagar|yape|plin|tarjeta/.test(pregunta)) {
      return res.json({ message: 'Aceptamos Yape, Plin y tarjeta. En esta demostración ningún pago es real: no se cobra dinero.' });
    }
    if (/envio|delivery|entrega|despacho/.test(pregunta)) {
      return res.json({ message: 'Hacemos entregas a domicilio en tu provincia y distrito. Elige la dirección al finalizar la compra.' });
    }
    if (/cupon|descuento|oferta/.test(pregunta)) {
      return res.json({ message: 'Usa el cupón DESCUENTO10 en el carrito para obtener 10% de descuento.' });
    }
    if (/servicio|asesoria|tecnico|suelo|vacuna/.test(pregunta)) {
      return res.json({ message: 'Ofrecemos asesoría técnica, análisis de suelo, vacunación y riego. Míralos en Agropecuaria → Servicios.' });
    }
    const productos = await sequelize.query('SELECT nombre_producto, precio_unidad, unidad_medida, stock FROM productos', { type: QueryTypes.SELECT });
    const encontrado = productos.find((p) => normalizar(p.nombre_producto).split(' ').some((w) => w.length > 2 && pregunta.includes(w)));
    if (encontrado) {
      return res.json({ message: `${encontrado.nombre_producto}: S/ ${Number(encontrado.precio_unidad).toFixed(2)} por ${encontrado.unidad_medida}. Stock disponible: ${encontrado.stock}.` });
    }
    return res.json({ message: 'No estoy seguro. Pregúntame por un producto (ej. "papa"), formas de pago, envíos o descuentos.' });
  } catch (error) {
    console.error('Error en /api/chatbot:', error.message);
    return res.status(500).json({ message: 'El asistente no está disponible en este momento.' });
  }
}
