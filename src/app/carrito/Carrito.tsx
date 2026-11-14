"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PuffLoader } from "react-spinners";
import DetallesPago, { ResultadoPedido } from "./DetallesPago";
import { apiFetch, obtenerToken } from "@/lib/sesion";

type Item = {
  id_producto: number;
  nombre_producto: string;
  descripcion: string;
  imagen: string;
  precio_unitario: string;
  unidad_medida: string;
  stock: number;
  cantidad: number;
};

// Solo para mostrar el descuento; el servidor vuelve a validar el cupón al crear el pedido.
const CUPONES: Record<string, number> = { DESCUENTO10: 0.1 };

const Carrito: React.FC = () => {
  const [carrito, setCarrito] = useState<Item[]>([]);
  const [cargando, setCargando] = useState(true);
  const [sinSesion, setSinSesion] = useState(false);
  const [paso, setPaso] = useState<"carrito" | "pago" | "listo">("carrito");
  const [cupon, setCupon] = useState("");
  const [cuponAplicado, setCuponAplicado] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [resultado, setResultado] = useState<ResultadoPedido | null>(null);

  const cargar = async () => {
    if (!obtenerToken()) {
      setSinSesion(true);
      setCargando(false);
      return;
    }
    try {
      const res = await apiFetch("/api/carrito");
      if (res.status === 401) {
        setSinSesion(true);
        return;
      }
      const data = await res.json();
      setCarrito(Array.isArray(data) ? data : []);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const cambiarCantidad = async (item: Item, cantidad: number) => {
    setMensaje("");
    const res = cantidad <= 0
      ? await apiFetch("/api/carrito", { method: "DELETE", body: JSON.stringify({ id_producto: item.id_producto }) })
      : await apiFetch("/api/carrito", { method: "PUT", body: JSON.stringify({ id_producto: item.id_producto, cantidad }) });
    const data = await res.json();
    if (!res.ok) {
      setMensaje(data.message || "No se pudo actualizar el carrito.");
      return;
    }
    setCarrito(data.carrito || []);
  };

  const subtotal = carrito.reduce((t, i) => t + Number(i.precio_unitario) * i.cantidad, 0);
  const descuento = Math.round(subtotal * (CUPONES[cuponAplicado] || 0) * 100) / 100;

  const aplicarCupon = () => {
    const c = cupon.trim().toUpperCase();
    if (CUPONES[c]) {
      setCuponAplicado(c);
      setMensaje(`Cupón ${c} aplicado.`);
    } else {
      setCuponAplicado("");
      setMensaje("Ese cupón no es válido.");
    }
  };

  if (cargando) {
    return (
      <div className="flex justify-center items-center h-96">
        <PuffLoader color="#36D7B7" size={80} />
      </div>
    );
  }

  if (sinSesion) {
    return (
      <div className="max-w-md mx-auto text-center bg-white shadow rounded-lg p-8 my-8">
        <h2 className="text-2xl font-bold text-green-800 mb-2">Inicia sesión para ver tu carrito</h2>
        <p className="text-gray-600 mb-6">Tu carrito se guarda en tu cuenta para que no pierdas tus productos.</p>
        <Link href="/login?volver=/carrito" className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700">Iniciar sesión</Link>
      </div>
    );
  }

  if (paso === "listo" && resultado) {
    return (
      <div className="max-w-lg mx-auto bg-white shadow rounded-lg p-8 my-8 text-center" data-testid="pedido-confirmado">
        <h2 className="text-2xl font-bold text-green-800 mb-2">¡Pedido #{resultado.id_pedido} registrado!</h2>
        <p className="text-gray-700 mb-4">{resultado.message}</p>
        <dl className="text-left text-sm bg-gray-50 rounded-lg p-4 space-y-1 mb-6">
          <div className="flex justify-between"><dt>Total</dt><dd className="font-semibold">S/ {Number(resultado.total).toFixed(2)}</dd></div>
          <div className="flex justify-between"><dt>Método</dt><dd>{resultado.metodo}</dd></div>
          <div className="flex justify-between"><dt>Estado</dt><dd className="capitalize">{resultado.estado}</dd></div>
          <div className="flex justify-between gap-4"><dt>Referencia</dt><dd className="font-mono">{resultado.referencia}</dd></div>
        </dl>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/mis-pedidos" className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700">Ver mis pedidos</Link>
          <Link href="/agropecuaria/productos" className="bg-gray-200 px-5 py-2 rounded-lg hover:bg-gray-300">Seguir comprando</Link>
        </div>
      </div>
    );
  }

  if (paso === "pago") {
    return (
      <DetallesPago
        productos={carrito}
        subtotal={subtotal}
        descuento={descuento}
        cupon={cuponAplicado}
        onVolver={() => setPaso("carrito")}
        onPedidoCreado={(r) => {
          setResultado(r);
          setCarrito([]);
          setPaso("listo");
        }}
      />
    );
  }

  return (
    <div className="container mx-auto my-8 px-0 sm:px-4">
      <h2 className="text-center text-3xl font-bold text-green-800 mb-8">Carrito de compras</h2>
      {mensaje && <p className="mb-4 rounded-lg bg-yellow-50 border border-yellow-200 p-3 text-yellow-900" role="status">{mensaje}</p>}

      <div className="flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-2/3 bg-white shadow-md rounded-lg p-4">
          {carrito.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-500 mb-4">Tu carrito está vacío.</p>
              <Link href="/agropecuaria/productos" className="text-green-700 font-semibold hover:underline">Ver productos</Link>
            </div>
          ) : (
            <ul className="divide-y">
              {carrito.map((item) => (
                <li key={item.id_producto} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4" data-testid="item-carrito">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={item.imagen} alt={item.nombre_producto} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0">
                      <h4 className="font-semibold">{item.nombre_producto}</h4>
                      <p className="text-sm text-gray-500">S/ {Number(item.precio_unitario).toFixed(2)} por {item.unidad_medida}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="flex items-center border rounded-lg">
                      <button aria-label="Quitar uno" className="px-3 py-1 text-lg" onClick={() => cambiarCantidad(item, item.cantidad - 1)}>−</button>
                      <span className="px-3 tabular-nums" data-testid="cantidad">{item.cantidad}</span>
                      <button aria-label="Agregar uno" className="px-3 py-1 text-lg disabled:opacity-40" disabled={item.cantidad >= item.stock} onClick={() => cambiarCantidad(item, item.cantidad + 1)}>+</button>
                    </div>
                    <span className="font-semibold tabular-nums w-24 text-right">S/ {(Number(item.precio_unitario) * item.cantidad).toFixed(2)}</span>
                    <button className="text-red-600 text-sm hover:underline" onClick={() => cambiarCantidad(item, 0)}>Quitar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <Link href="/agropecuaria/productos" className="inline-block bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg">← Seguir comprando</Link>
          </div>
        </div>

        <div className="w-full md:w-1/3 bg-white shadow-md rounded-lg p-4 h-fit">
          <h3 className="text-xl font-bold mb-4">Resumen</h3>
          <div className="flex justify-between py-1"><span>Subtotal</span><span className="font-semibold">S/ {subtotal.toFixed(2)}</span></div>
          {descuento > 0 && <div className="flex justify-between py-1 text-green-700"><span>Cupón {cuponAplicado}</span><span>−S/ {descuento.toFixed(2)}</span></div>}
          <div className="flex justify-between py-2 text-lg font-bold border-t mt-2"><span>Total</span><span>S/ {(subtotal - descuento).toFixed(2)}</span></div>

          <label htmlFor="cupon" className="block text-sm font-semibold mt-4 mb-1">Cupón (prueba DESCUENTO10)</label>
          <div className="flex gap-2">
            <input id="cupon" type="text" value={cupon} onChange={(e) => setCupon(e.target.value)} placeholder="Código" className="flex-1 min-w-0 p-2 border border-gray-300 rounded-lg" />
            <button onClick={aplicarCupon} className="bg-gray-200 hover:bg-gray-300 px-3 rounded-lg">Aplicar</button>
          </div>

          <button
            className="mt-6 w-full bg-orange-500 text-white px-4 py-3 rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50"
            disabled={carrito.length === 0}
            onClick={() => setPaso("pago")}
          >
            Finalizar compra
          </button>
        </div>
      </div>
    </div>
  );
};

export default Carrito;
