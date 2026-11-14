"use client";
import Link from "next/link";
import "../globals.css";
import FormularioSolicitud from "@/componentes/FormularioSolicitud";

// Página de contacto. Los mensajes se guardan en la base de datos (tabla solicitudes).
export default function Contacto() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-green-800 text-white p-4">
        <div className="container mx-auto flex flex-wrap gap-4 justify-between items-center">
          <h1 className="text-2xl font-bold">Contacto</h1>
          <nav className="flex gap-4 text-sm">
            <Link href="/" className="hover:underline">Inicio</Link>
            <Link href="/agropecuaria/productos" className="hover:underline">Agropecuaria</Link>
            <Link href="/computacion/soporteTecnico" className="hover:underline">Computación</Link>
          </nav>
        </div>
      </header>
      <main className="container mx-auto p-4 max-w-3xl grid md:grid-cols-2 gap-6">
        <section className="bg-white rounded-lg shadow p-6 space-y-2 text-gray-700">
          <h2 className="text-xl font-bold text-gray-900">Escríbenos</h2>
          <p><strong>Correo:</strong> contacto@demo.local</p>
          <p><strong>Celular:</strong> 900 000 000</p>
          <p><strong>Horario:</strong> lunes a sábado, 8:00 a 18:00</p>
          <p className="text-sm text-gray-500">Datos ficticios de demostración.</p>
        </section>
        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3">Envíanos un mensaje</h2>
          <FormularioSolicitud tipo="contacto" area="general" />
        </section>
      </main>
    </div>
  );
}
