"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ListaPedidos, { Pedido } from "@/componentes/ListaPedidos";
import { apiFetch, cerrarSesion, obtenerUsuario } from "@/lib/sesion";
import "../../globals.css";

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
  const [aviso, setAviso] = useState("");
  const [solicitudes, setSolicitudes] = useState<{ id_solicitud: number; tipo: string; area: string; nombre: string | null; email: string; mensaje: string | null; creado_en: string }[]>([]);
  const router = useRouter();

  const cargar = async () => {
    const r = await apiFetch("/api/pedidos?todos=1");
    if (r.status === 401) return router.push("/login?volver=/admin/pedidos");
    const data = await r.json();
    setPedidos(Array.isArray(data) ? data : []);
    const rs = await apiFetch("/api/solicitudes");
    const sol = await rs.json();
    setSolicitudes(Array.isArray(sol) ? sol : []);
  };

  useEffect(() => {
    if (obtenerUsuario()?.rol !== "admin") {
      router.push("/login?volver=/admin/pedidos");
      return;
    }
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiarEstado = async (id_pedido: number, estado: string) => {
    const r = await apiFetch("/api/pedidos", { method: "PATCH", body: JSON.stringify({ id_pedido, estado }) });
    const data = await r.json();
    setAviso(data.message || "");
    cargar();
  };

  const pendientes = pedidos?.filter((p) => p.estado === "pendiente").length ?? 0;
  const vendido = pedidos?.filter((p) => p.estado !== "cancelado").reduce((s, p) => s + Number(p.total), 0) ?? 0;

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gray-900 text-white p-4">
        <div className="container mx-auto flex flex-wrap gap-4 justify-between items-center">
          <h1 className="text-2xl font-bold">Administración · Pedidos</h1>
          <nav className="flex gap-4 text-sm">
            <Link href="/agropecuaria/CrudProductos" className="hover:underline">Productos</Link>
            <Link href="/agropecuaria/productos" className="hover:underline">Ver tienda</Link>
            <button
              onClick={() => {
                cerrarSesion();
                router.push("/");
              }}
              className="hover:underline"
            >
              Cerrar sesión
            </button>
          </nav>
        </div>
      </header>
      <main className="container mx-auto p-4 max-w-4xl space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">Por verificar</p>
            <p className="text-3xl font-bold" data-testid="pendientes">{pendientes}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">Ventas (demo)</p>
            <p className="text-3xl font-bold">S/ {vendido.toFixed(2)}</p>
          </div>
        </div>
        <p className="text-sm text-gray-600">
          Los pagos con Yape o Plin de la demo llegan como <em>pendiente</em>: márcalos como <em>pagado</em> para confirmarlos. Ningún pago es real.
        </p>
        {aviso && <p className="rounded-lg bg-green-50 border border-green-200 p-3 text-green-900" role="status">{aviso}</p>}
        {pedidos === null ? <p className="text-center py-10 text-gray-500">Cargando…</p> : <ListaPedidos pedidos={pedidos} onCambiarEstado={cambiarEstado} />}
        <section className="pt-6">
          <h2 className="text-xl font-bold mb-3">Solicitudes de servicio y boletín ({solicitudes.length})</h2>
          {solicitudes.length === 0 ? (
            <p className="text-gray-500">Aún no hay solicitudes.</p>
          ) : (
            <ul className="space-y-2">
              {solicitudes.map((s) => (
                <li key={s.id_solicitud} className="bg-white rounded-lg shadow p-3 text-sm" data-testid="solicitud">
                  <span className="font-semibold capitalize">{s.tipo}</span> · {s.area} · {s.nombre || "—"} &lt;{s.email}&gt;
                  <span className="text-gray-500"> · {new Date(s.creado_en).toLocaleString("es-PE")}</span>
                  {s.mensaje && <p className="mt-1 text-gray-700">{s.mensaje}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
