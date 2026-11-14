// src/app/carrito/DetallesPago.tsx
// Formulario de entrega y pago. Los pagos son de DEMOSTRACIÓN: no se cobra dinero
// y nunca se piden datos reales de tarjeta.
"use client";

import React, { useEffect, useState } from "react";
import { HashLoader } from "react-spinners";
import { apiFetch, obtenerUsuario } from "@/lib/sesion";

interface Producto {
  id_producto: number;
  nombre_producto: string;
  precio_unitario: number | string;
  cantidad: number;
}

export interface ResultadoPedido {
  id_pedido: number;
  total: number;
  estado: string;
  referencia: string;
  metodo: string;
  message: string;
}

interface DetallesPagoProps {
  productos: Producto[];
  subtotal: number;
  descuento: number;
  cupon: string;
  onPedidoCreado: (r: ResultadoPedido) => void;
  onVolver: () => void;
}

type Ubicacion = { id: string; name: string };

const NUMERO_DEMO = "900 000 000";

const DetallesPago: React.FC<DetallesPagoProps> = ({ productos, subtotal, descuento, cupon, onPedidoCreado, onVolver }) => {
  const usuario = obtenerUsuario();
  const [formulario, setFormulario] = useState({
    nombre: usuario?.nombre?.split(" ")[0] || "",
    apellidos: usuario?.nombre?.split(" ").slice(1).join(" ") || "",
    telefono: "",
    email: usuario?.email || "",
    direccion: "",
    provincia: "",
    distrito: "",
    codigoPostal: "",
    metodoPago: "yape",
    numeroOperacion: "",
  });
  const [provincias, setProvincias] = useState<Ubicacion[]>([]);
  const [distritos, setDistritos] = useState<Ubicacion[]>([]);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/provincias")
      .then((r) => r.json())
      .then((data) => setProvincias(Array.isArray(data) ? data : []))
      .catch(() => setProvincias([]));
  }, []);

  const manejarCambio = async (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormulario((f) => ({ ...f, [name]: value, ...(name === "provincia" ? { distrito: "" } : {}) }));
    if (name === "provincia") {
      const prov = provincias.find((p) => p.name === value);
      setDistritos([]);
      if (prov) {
        const r = await fetch(`/api/distritos?province_id=${prov.id}`);
        const data = await r.json();
        setDistritos(Array.isArray(data) ? data : []);
      }
    }
  };

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^9\d{8}$/.test(formulario.telefono)) {
      setError("El celular debe tener 9 dígitos y empezar con 9.");
      return;
    }
    setProcesando(true);
    try {
      const res = await apiFetch("/api/pedidos", {
        method: "POST",
        body: JSON.stringify({ ...formulario, cupon }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "No se pudo registrar el pedido.");
      onPedidoCreado(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo registrar el pedido.");
    } finally {
      setProcesando(false);
    }
  };

  if (procesando) {
    return (
      <div className="flex flex-col gap-4 justify-center items-center h-96">
        <HashLoader color="#36D7B7" size={70} />
        <p className="text-gray-600">Registrando tu pedido…</p>
      </div>
    );
  }

  const total = subtotal - descuento;
  const campo = "border border-gray-300 rounded-lg p-3 w-full";

  return (
    <div className="bg-gray-100 p-2 md:p-8">
      <div className="flex flex-col md:grid md:grid-cols-3 gap-8 p-4 md:p-8 bg-white rounded-lg shadow-lg max-w-6xl mx-auto">
        {/* Resumen del pedido */}
        <div className="p-4 border border-gray-300 rounded-lg bg-gray-50 h-fit">
          <h3 className="font-bold text-xl mb-4 text-gray-900">Tu pedido</h3>
          <div className="space-y-3">
            {productos.map((p) => (
              <div key={p.id_producto} className="flex justify-between gap-2 text-sm">
                <p>{p.nombre_producto} × {p.cantidad}</p>
                <p className="whitespace-nowrap">S/ {(Number(p.precio_unitario) * p.cantidad).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="border-t mt-4 pt-3 space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>S/ {subtotal.toFixed(2)}</span></div>
            {descuento > 0 && <div className="flex justify-between text-green-700"><span>Cupón {cupon}</span><span>−S/ {descuento.toFixed(2)}</span></div>}
            <div className="flex justify-between font-bold text-lg"><span>Total</span><span data-testid="total-pago">S/ {total.toFixed(2)}</span></div>
          </div>
          <button type="button" onClick={onVolver} className="mt-4 text-sm text-green-700 hover:underline">← Volver al carrito</button>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-2xl md:text-3xl font-semibold mb-4 text-gray-900">Datos de entrega y pago</h2>

          <div className="mb-6 rounded-lg border-l-4 border-orange-500 bg-orange-50 p-3 text-sm text-orange-900">
            <strong>Modo demostración.</strong> Este proyecto de portafolio no cobra dinero ni se conecta con Yape,
            Plin ni bancos. No ingreses datos reales de tarjeta.
          </div>

          <form onSubmit={confirmar} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" name="nombre" value={formulario.nombre} onChange={manejarCambio} placeholder="Nombre*" required className={campo} autoComplete="given-name" />
              <input type="text" name="apellidos" value={formulario.apellidos} onChange={manejarCambio} placeholder="Apellidos*" required className={campo} autoComplete="family-name" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="email" name="email" value={formulario.email} onChange={manejarCambio} placeholder="Correo electrónico*" required className={campo} autoComplete="email" />
              <input type="tel" name="telefono" value={formulario.telefono} onChange={manejarCambio} placeholder="Celular (9 dígitos)*" required inputMode="numeric" maxLength={9} className={campo} autoComplete="tel" />
            </div>
            <input type="text" name="direccion" value={formulario.direccion} onChange={manejarCambio} placeholder="Dirección de entrega*" required className={campo} autoComplete="street-address" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <select name="provincia" value={formulario.provincia} onChange={manejarCambio} required className={campo}>
                <option value="">Provincia*</option>
                {provincias.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
              <select name="distrito" value={formulario.distrito} onChange={manejarCambio} required disabled={!formulario.provincia} className={campo}>
                <option value="">Distrito*</option>
                {distritos.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
              <input type="text" name="codigoPostal" value={formulario.codigoPostal} onChange={manejarCambio} placeholder="Código postal (opcional)" className={campo} />
            </div>

            <fieldset className="pt-2">
              <legend className="font-bold text-gray-700 mb-2">Método de pago</legend>
              <div className="grid grid-cols-3 gap-2">
                {[
                  ["yape", "Yape"],
                  ["plin", "Plin"],
                  ["tarjeta", "Tarjeta"],
                ].map(([valor, texto]) => (
                  <label key={valor} className={`cursor-pointer rounded-lg border p-3 text-center font-semibold ${formulario.metodoPago === valor ? "border-green-600 bg-green-50 text-green-800" : "border-gray-300"}`}>
                    <input type="radio" name="metodoPago" value={valor} checked={formulario.metodoPago === valor} onChange={manejarCambio} className="sr-only" />
                    {texto}
                  </label>
                ))}
              </div>
            </fieldset>

            {formulario.metodoPago === "tarjeta" ? (
              <div className="rounded-lg bg-gray-50 border p-4 text-sm text-gray-700">
                <p className="font-semibold">Pago con tarjeta simulado</p>
                <p>Al confirmar, el sistema aprobará el pago como en una pasarela de prueba. No se solicita ni se guarda ningún número de tarjeta.</p>
              </div>
            ) : (
              <div className="rounded-lg bg-gray-50 border p-4 text-sm text-gray-700 space-y-3">
                <div className="flex items-center gap-4">
                  <div className="h-24 w-24 shrink-0 rounded-lg border-2 border-dashed border-gray-400 flex items-center justify-center text-center text-xs text-gray-500">QR de<br />demostración</div>
                  <p>
                    Número ficticio de {formulario.metodoPago === "yape" ? "Yape" : "Plin"}: <strong>{NUMERO_DEMO}</strong>.
                    El pedido quedará <em>pendiente</em> hasta que el administrador lo verifique.
                  </p>
                </div>
                <input type="text" name="numeroOperacion" value={formulario.numeroOperacion} onChange={manejarCambio} placeholder="N° de operación (opcional en la demo)" maxLength={30} className={campo} />
              </div>
            )}

            {error && <p className="rounded-lg bg-red-50 border border-red-200 p-3 text-red-700" role="alert">{error}</p>}

            <button type="submit" className="bg-green-600 text-white w-full py-3 rounded-lg font-semibold hover:bg-green-700 transition">
              Confirmar pedido · S/ {total.toFixed(2)}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DetallesPago;
