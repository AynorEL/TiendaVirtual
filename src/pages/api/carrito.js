// Carrito del usuario autenticado (el ID sale del token, nunca del navegador).
//  GET              → productos del carrito
//  POST   { id_producto, cantidad } → agrega (suma cantidad)
//  PUT    { id_producto, cantidad } → fija la cantidad
//  DELETE { id_producto }           → quita el producto
const { sequelize } = require('../../db');
const { QueryTypes } = require('sequelize');
const { requerirUsuario } = require('../../lib/auth');

async function carritoPendiente(id_usuario, crear) {
  const [c] = await sequelize.query(
    "SELECT id_carrito FROM carrito_compras WHERE id_usuario = ? AND estado = 'pendiente' LIMIT 1",
    { replacements: [id_usuario], type: QueryTypes.SELECT }
  );
  if (c || !crear) return c?.id_carrito ?? null;
  const [id] = await sequelize.query(
    "INSERT INTO carrito_compras (id_usuario, estado) VALUES (?, 'pendiente')",
    { replacements: [id_usuario], type: QueryTypes.INSERT }
  );
  return id;
}

async function listar(id_usuario) {
  return sequelize.query(
    `SELECT p.id_producto, p.nombre_producto, p.descripcion, p.imagen, p.precio_unidad, p.unidad_medida, p.stock,
            dc.cantidad, dc.precio_unitario
     FROM detalles_carrito dc
     JOIN productos p ON dc.id_producto = p.id_producto
     JOIN carrito_compras cc ON dc.id_carrito = cc.id_carrito
     WHERE cc.id_usuario = ? AND cc.estado = 'pendiente'
     ORDER BY p.nombre_producto`,
    { replacements: [id_usuario], type: QueryTypes.SELECT }
  );
}

export default async function handler(req, res) {
  const usuario = requerirUsuario(req, res);
  if (!usuario) return;
  const id_usuario = usuario.id_usuario;

  try {
    if (req.method === 'GET') {
      return res.status(200).json(await listar(id_usuario));
    }

    const id_producto = parseInt(req.body?.id_producto, 10);
    const cantidad = parseInt(req.body?.cantidad, 10);
    if (!id_producto) return res.status(400).json({ success: false, message: 'Falta el producto.' });

    if (req.method === 'DELETE') {
      const id_carrito = await carritoPendiente(id_usuario, false);
      if (id_carrito) {
        await sequelize.query('DELETE FROM detalles_carrito WHERE id_carrito = ? AND id_producto = ?',
          { replacements: [id_carrito, id_producto], type: QueryTypes.DELETE });
      }
      return res.status(200).json({ success: true, message: 'Producto eliminado del carrito', carrito: await listar(id_usuario) });
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      if (!cantidad || cantidad <= 0) {
        return res.status(400).json({ success: false, message: 'La cantidad debe ser mayor a cero.' });
      }
      const [producto] = await sequelize.query('SELECT precio_unidad, stock, nombre_producto FROM productos WHERE id_producto = ?',
        { replacements: [id_producto], type: QueryTypes.SELECT });
      if (!producto) return res.status(404).json({ success: false, message: 'El producto no existe.' });

      const id_carrito = await carritoPendiente(id_usuario, true);
      const [actual] = await sequelize.query('SELECT cantidad FROM detalles_carrito WHERE id_carrito = ? AND id_producto = ?',
        { replacements: [id_carrito, id_producto], type: QueryTypes.SELECT });
      const nueva = req.method === 'POST' ? (actual?.cantidad || 0) + cantidad : cantidad;
      if (nueva > producto.stock) {
        return res.status(400).json({ success: false, message: `Solo hay ${producto.stock} unidades de ${producto.nombre_producto}.` });
      }
      if (actual) {
        await sequelize.query('UPDATE detalles_carrito SET cantidad = ?, precio_unitario = ? WHERE id_carrito = ? AND id_producto = ?',
          { replacements: [nueva, producto.precio_unidad, id_carrito, id_producto], type: QueryTypes.UPDATE });
      } else {
        await sequelize.query('INSERT INTO detalles_carrito (id_carrito, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
          { replacements: [id_carrito, id_producto, nueva, producto.precio_unidad], type: QueryTypes.INSERT });
      }
      return res.status(200).json({ success: true, message: 'Carrito actualizado', carrito: await listar(id_usuario) });
    }

    return res.status(405).json({ success: false, message: 'Método no permitido' });
  } catch (error) {
    console.error('Error en /api/carrito:', error.message);
    return res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
}
