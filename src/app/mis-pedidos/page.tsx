"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ListaPedidos, { Pedido } from "@/componentes/ListaPedidos";
import { apiFetch, obtenerToken } from "@/lib/sesion";
import "../globals.css";

export default function MisPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[] | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!obtenerToken()) {
      router.push("/login?volver=/mis-pedidos");
      return;
    }
    apiFetch("/api/pedidos").then(async (r) => {
      if (r.status === 401) return router.push("/login?volver=/mis-pedidos");
      const data = await r.json();
      setPedidos(Array.isArray(data) ? data : []);
    });
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-green-800 text-white p-4">
        <div className="container mx-auto flex flex-wrap gap-4 justify-between items-center">
          <h1 className="text-2xl font-bold">Mis pedidos</h1>
          <nav className="flex gap-4 text-sm">
            <Link href="/agropecuaria/productos" className="hover:underline">Productos</Link>
            <Link href="/carrito" className="hover:underline">Carrito</Link>
            <Link href="/" className="hover:underline">Inicio</Link>
          </nav>
        </div>
      </header>
      <main className="container mx-auto p-4 max-w-3xl">
        {pedidos === null ? <p className="text-center py-10 text-gray-500">Cargando…</p> : <ListaPedidos pedidos={pedidos} />}
      </main>
    </div>
  );
}
