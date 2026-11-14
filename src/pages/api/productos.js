// Catálogo público de productos agropecuarios. GET ?search=texto
const { sequelize } = require('../../db');
const { QueryTypes } = require('sequelize');

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Método no permitido' });
  const search = String(req.query.search || '').trim();
  try {
    const productos = await sequelize.query(
      `SELECT p.id_producto, p.nombre_producto, p.descripcion, p.precio_unidad, p.unidad_medida,
              p.stock, p.imagen, p.id_categoria, COALESCE(c.nombre_categoria, 'Sin categoría') AS nombre_categoria
       FROM productos p LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
       WHERE p.nombre_producto LIKE ?
       ORDER BY p.nombre_producto`,
      { replacements: [`%${search}%`], type: QueryTypes.SELECT }
    );
    res.status(200).json(productos);
  } catch (error) {
    console.error('Error al obtener productos:', error.message);
    res.status(500).json({ message: 'Error al obtener productos' });
  }
}
