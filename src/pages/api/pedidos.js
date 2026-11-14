// Pedidos. IMPORTANTE: los pagos son de DEMOSTRACIÓN — no se cobra dinero ni se
// conecta con Yape, Plin ni bancos, y nunca se piden datos reales de tarjeta.
//  POST  → crea el pedido con el carrito del usuario (precios y stock del servidor)
//  GET   → mis pedidos (o todos, si es administrador y ?todos=1)
//  PATCH { id_pedido, estado } → el administrador cambia el estado
const crypto = require('crypto');
const { sequelize } = require('../../db');
const { QueryTypes } = require('sequelize');
const { requerirUsuario } = require('../../lib/auth');

const METODOS = { yape: 'Yape (demo)', plin: 'Plin (demo)', tarjeta: 'Tarjeta (demo)' };
const ESTADOS = ['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado'];
const CUPONES = { DESCUENTO10: 0.1 };

function texto(v, max) {
  return String(v ?? '').trim().slice(0, max);
}

async function detalles(ids) {
  if (!ids.length) return {};
  const filas = await sequelize.query(
    `SELECT id_pedido, id_producto, nombre_producto, cantidad, precio_unitario FROM detalle_pedidos WHERE id_pedido IN (${ids.map(() => '?').join(',')})`,
    { replacements: ids, type: QueryTypes.SELECT }
  );
  return filas.reduce((acc, f) => ((acc[f.id_pedido] ||= []).push(f), acc), {});
}

export default async function handler(req, res) {
  const usuario = requerirUsuario(req, res);
  if (!usuario) return;

  try {
    if (req.method === 'GET') {
      const todos = usuario.rol === 'admin' && req.query.todos === '1';
      const pedidos = await sequelize.query(
        `SELECT p.*, u.email AS cuenta FROM pedidos p JOIN usuarios u ON u.id_usuario = p.id_usuario
         ${todos ? '' : 'WHERE p.id_usuario = ?'} ORDER BY p.id_pedido DESC`,
        { replacements: todos ? [] : [usuario.id_usuario], type: QueryTypes.SELECT }
      );
      const det = await detalles(pedidos.map((p) => p.id_pedido));
      return res.status(200).json(pedidos.map((p) => ({ ...p, productos: det[p.id_pedido] || [] })));
    }

    if (req.method === 'PATCH') {
      if (usuario.rol !== 'admin') return res.status(403).json({ success: false, message: 'Solo el administrador puede cambiar estados.' });
      const id = parseInt(req.body?.id_pedido, 10);
      const estado = req.body?.estado;
      if (!id || !ESTADOS.includes(estado)) return res.status(400).json({ success: false, message: 'Datos inválidos.' });
      await sequelize.query('UPDATE pedidos SET estado = ? WHERE id_pedido = ?', { replacements: [estado, id], type: QueryTypes.UPDATE });
      return res.status(200).json({ success: true, message: `Pedido #${id} marcado como ${estado}.` });
    }

    if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'Método no permitido' });

    // ---- Crear pedido ----
    const b = req.body || {};
    const datos = {
      nombre: texto(b.nombre, 100), apellidos: texto(b.apellidos, 100), telefono: texto(b.telefono, 20),
      email: texto(b.email, 120), direccion: texto(b.direccion, 200), provincia: texto(b.provincia, 80),
      distrito: texto(b.distrito, 80), codigoPostal: texto(b.codigoPostal, 10),
    };
    const metodo = b.metodoPago;
    const faltan = ['nombre', 'apellidos', 'telefono', 'email', 'direccion', 'provincia', 'distrito'].filter((k) => !datos[k]);
    if (faltan.length) return res.status(400).json({ success: false, message: `Completa: ${faltan.join(', ')}.` });
    if (!/^9\d{8}$/.test(datos.telefono)) return res.status(400).json({ success: false, message: 'El celular debe tener 9 dígitos y empezar con 9.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) return res.status(400).json({ success: false, message: 'El correo no es válido.' });
    if (!METODOS[metodo]) return res.status(400).json({ success: false, message: 'Elige un método de pago.' });
    const operacion = texto(b.numeroOperacion, 30);
    const referencia = (operacion ? `DEMO-${operacion}` : `DEMO-${metodo.toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`).slice(0, 40);

    const t = await sequelize.transaction();
    try {
      const items = await sequelize.query(
        `SELECT dc.id_carrito, dc.id_producto, dc.cantidad, p.nombre_producto, p.precio_unidad, p.stock
         FROM detalles_carrito dc
         JOIN carrito_compras cc ON cc.id_carrito = dc.id_carrito
         JOIN productos p ON p.id_producto = dc.id_producto
         WHERE cc.id_usuario = ? AND cc.estado = 'pendiente' FOR UPDATE`,
        { replacements: [usuario.id_usuario], type: QueryTypes.SELECT, transaction: t }
      );
      if (!items.length) {
        await t.rollback();
        return res.status(400).json({ success: false, message: 'Tu carrito está vacío.' });
      }
      const sinStock = items.find((i) => i.cantidad > i.stock);
      if (sinStock) {
        await t.rollback();
        return res.status(400).json({ success: false, message: `No hay stock suficiente de ${sinStock.nombre_producto} (quedan ${sinStock.stock}).` });
      }
      const subtotal = items.reduce((s, i) => s + Number(i.precio_unidad) * i.cantidad, 0);
      const tasa = CUPONES[texto(b.cupon, 30).toUpperCase()] || 0;
      const descuento = Math.round(subtotal * tasa * 100) / 100;
      const total = Math.round((subtotal - descuento) * 100) / 100;
      // Simulación: la "tarjeta demo" se aprueba al instante; Yape/Plin quedan por verificar.
      const estado = metodo === 'tarjeta' ? 'pagado' : 'pendiente';

      const [id_pedido] = await sequelize.query(
        `INSERT INTO pedidos (id_usuario, nombre, apellidos, telefono, email, direccion, provincia, distrito, codigoPostal,
                              metodoPago, referencia_pago, subtotal, descuento, total, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        { replacements: [usuario.id_usuario, datos.nombre, datos.apellidos, datos.telefono, datos.email, datos.direccion,
            datos.provincia, datos.distrito, datos.codigoPostal || null, METODOS[metodo], referencia, subtotal.toFixed(2),
            descuento.toFixed(2), total.toFixed(2), estado], type: QueryTypes.INSERT, transaction: t }
      );
      for (const i of items) {
        await sequelize.query(
          'INSERT INTO detalle_pedidos (id_pedido, id_producto, nombre_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?, ?)',
          { replacements: [id_pedido, i.id_producto, i.nombre_producto, i.cantidad, i.precio_unidad], type: QueryTypes.INSERT, transaction: t }
        );
        await sequelize.query('UPDATE productos SET stock = stock - ? WHERE id_producto = ?',
          { replacements: [i.cantidad, i.id_producto], type: QueryTypes.UPDATE, transaction: t });
      }
      await sequelize.query("UPDATE carrito_compras SET estado = 'comprado' WHERE id_carrito = ?",
        { replacements: [items[0].id_carrito], type: QueryTypes.UPDATE, transaction: t });
      await t.commit();

      return res.status(201).json({
        success: true, id_pedido, total, estado, referencia, metodo: METODOS[metodo],
        message: estado === 'pagado'
          ? 'Pago de demostración aprobado. No se realizó ningún cobro real.'
          : 'Pedido registrado. El pago de demostración queda pendiente de verificación.',
      });
    } catch (e) {
      await t.rollback();
      throw e;
    }
  } catch (error) {
    console.error('Error en /api/pedidos:', error.message);
    return res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
}
