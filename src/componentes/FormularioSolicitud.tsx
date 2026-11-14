"use client";
// Formulario de contacto o suscripción que guarda la solicitud en la base de datos.
import { useState } from "react";

export default function FormularioSolicitud({
  tipo,
  area,
  oscuro = false,
}: {
  tipo: "contacto" | "boletin";
  area: "computacion" | "agropecuaria" | "general";
  oscuro?: boolean;
}) {
  const [datos, setDatos] = useState({ nombre: "", email: "", mensaje: "" });
  const [estado, setEstado] = useState<{ ok: boolean; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    try {
      const r = await fetch("/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...datos, tipo, area }),
      });
      const data = await r.json();
      setEstado({ ok: r.ok, texto: data.message });
      if (r.ok) setDatos({ nombre: "", email: "", mensaje: "" });
    } catch {
      setEstado({ ok: false, texto: "No se pudo enviar. Revisa tu conexión." });
    } finally {
      setEnviando(false);
    }
  };

  const input = oscuro
    ? "w-full px-4 py-2 rounded-md bg-gray-700 text-white placeholder-gray-400"
    : "w-full px-4 py-2 border border-gray-300 rounded text-black";

  if (estado?.ok) {
    return <p className={`font-semibold ${oscuro ? "text-green-300" : "text-green-800"}`} role="status">{estado.texto}</p>;
  }

  return (
    <form onSubmit={enviar} className="space-y-3">
      {tipo === "contacto" && (
        <input required placeholder="Nombre" aria-label="Nombre" value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} className={input} />
      )}
      <input required type="email" placeholder="Correo electrónico" aria-label="Correo electrónico" value={datos.email} onChange={(e) => setDatos({ ...datos, email: e.target.value })} className={input} />
      {tipo === "contacto" && (
        <textarea required rows={4} placeholder="¿Qué servicio necesitas?" aria-label="Mensaje" value={datos.mensaje} onChange={(e) => setDatos({ ...datos, mensaje: e.target.value })} className={input} />
      )}
      {estado && !estado.ok && <p className="text-red-500 text-sm" role="alert">{estado.texto}</p>}
      <button disabled={enviando} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-60">
        {enviando ? "Enviando…" : tipo === "boletin" ? "Suscribirse" : "Enviar mensaje"}
      </button>
    </form>
  );
}
