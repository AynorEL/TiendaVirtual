"use client";
// Lista de pedidos reutilizable (cliente y administrador).
import React from "react";

export type Pedido = {
  id_pedido: number;
  creado_en: string;
  nombre: string;
  apellidos: string;
  telefono: string;
  email: string;
  cuenta: string;
  direccion: string;
  provincia: string;
  distrito: string;
  metodoPago: string;
  referencia_pago: string;
  subtotal: string;
  descuento: string;
  total: string;
  estado: string;
  productos: { id_producto: number; nombre_producto: string; cantidad: number; precio_unitario: string }[];
};

const COLORES: Record<string, string> = {
  pendiente: "bg-yellow-100 text-yellow-900",
  pagado: "bg-green-100 text-green-900",
  enviado: "bg-blue-100 text-blue-900",
  entregado: "bg-emerald-100 text-emerald-900",
  cancelado: "bg-gray-200 text-gray-700",
};
export const ESTADOS = ["pendiente", "pagado", "enviado", "entregado", "cancelado"];

export default function ListaPedidos({
  pedidos,
  onCambiarEstado,
}: {
  pedidos: Pedido[];
  onCambiarEstado?: (id: number, estado: string) => void;
}) {
  if (!pedidos.length) {
    return <p className="text-center text-gray-500 py-10">Todavía no hay pedidos.</p>;
  }
  return (
    <ul className="space-y-4">
      {pedidos.map((p) => (
        <li key={p.id_pedido} className="bg-white rounded-lg shadow p-4" data-testid="pedido">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-lg">Pedido #{p.id_pedido}</h3>
              <p className="text-sm text-gray-500">{new Date(p.creado_en).toLocaleString("es-PE")}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${COLORES[p.estado] || ""}`} data-testid="estado-pedido">
                {p.estado}
              </span>
              {onCambiarEstado && (
                <select
                  aria-label={`Cambiar estado del pedido ${p.id_pedido}`}
                  value={p.estado}
                  onChange={(e) => onCambiarEstado(p.id_pedido, e.target.value)}
                  className="border rounded-lg p-1 text-sm"
                  data-testid="cambiar-estado"
                >
                  {ESTADOS.map((e) => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
          <ul className="mt-3 text-sm divide-y">
            {p.productos.map((d, i) => (
              <li key={i} className="flex justify-between py-1">
                <span>{d.nombre_producto} × {d.cantidad}</span>
                <span className="tabular-nums">S/ {(Number(d.precio_unitario) * d.cantidad).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid sm:grid-cols-2 gap-2 text-sm text-gray-700">
            <p>
              <strong>Entrega:</strong> {p.nombre} {p.apellidos} · {p.telefono}
              <br />
              {p.direccion}, {p.distrito}, {p.provincia}
            </p>
            <p className="sm:text-right">
              <strong>Pago:</strong> {p.metodoPago} · <span className="font-mono break-all">{p.referencia_pago}</span>
              <br />
              {Number(p.descuento) > 0 && (
                <>
                  Descuento: −S/ {Number(p.descuento).toFixed(2)}
                  <br />
                </>
              )}
              <strong className="text-base">Total: S/ {Number(p.total).toFixed(2)}</strong>
            </p>
          </div>
          {onCambiarEstado && <p className="mt-2 text-xs text-gray-500">Cuenta: {p.cuenta}</p>}
        </li>
      ))}
    </ul>
  );
}
