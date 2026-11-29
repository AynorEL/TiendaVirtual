// src/app/login/page.tsx

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { guardarSesion } from "@/lib/sesion";
import { esDemo } from "@/componentes/AvisoDemo";
import '../globals.css';

// Cuentas de la base de datos de demostración (database/tiendavirtual.sql)
const CUENTAS_DEMO = [
  { rol: 'Administrador', email: 'admin@demo.local', clave: 'Admin123!' },
  { rol: 'Cliente', email: 'cliente@demo.local', clave: 'Cliente123!' },
];

export default function LoginRegister() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const mode = isLoginMode ? 'login' : 'register';
    const endpoint = '/api/login';

    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      mode: mode
    };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        if (isLoginMode) {
          // Guardar token y datos del usuario
          guardarSesion(data.token, data.usuario);

          // Notificación de éxito
          await Swal.fire({
            icon: 'success',
            title: '¡Bienvenido de nuevo!',
            text: 'Has iniciado sesión correctamente.',
            showConfirmButton: false,
            timer: 2000,
            background: '#1a202c',
            color: '#f7fafc',
          });

          // Volver a la página desde la que se pidió iniciar sesión (o al catálogo)
          const volver = new URLSearchParams(window.location.search).get('volver');
          router.push(volver && volver.startsWith('/') ? volver : data.usuario.rol === 'admin' ? '/admin/pedidos' : '/agropecuaria/productos');
        } else {
          // Registro exitoso, redirigir a la página de inicio de sesión
          await Swal.fire({
            icon: 'success',
            title: '¡Registro exitoso!',
            text: 'Tu cuenta ha sido creada. Por favor, inicia sesión.',
            showConfirmButton: false,
            timer: 2000,
            background: '#1a202c',
            color: '#f7fafc',
          });

          // Cambiar al modo de inicio de sesión
          setIsLoginMode(true);
          setFormData({
            name: "",
            email: formData.email,
            password: ""
          });
        }
      } else {
        // Notificación de error
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: data.message || 'Ocurrió un error, por favor inténtalo de nuevo',
          background: '#1a202c',
          color: '#f7fafc',
        });
      }
    } catch (error) {
      console.error('Error en la solicitud:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error en la solicitud',
        text: 'Error en el servidor o en la solicitud. Por favor, inténtalo de nuevo.',
        background: '#1a202c',
        color: '#f7fafc',
      });
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setFormData({
      name: "",
      email: "",
      password: ""
    });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage: `url(${isLoginMode ? '/images/iniciarSesion.webp' : '/images/inscribirse.webp'})`,
      }}
    >
      <div className="w-full max-w-md bg-black bg-opacity-70 p-10 rounded-3xl shadow-lg transition-all duration-500 ease-in-out">
        <h1 className="text-4xl font-bold text-center text-white mb-6">
          {isLoginMode ? 'Iniciar Sesión' : 'Registrarse'}
        </h1>

        <form onSubmit={handleFormSubmit} className="space-y-6">
          {/* Nombre (solo al registrarse) */}
          {!isLoginMode && (
            <input
              id="name"
              value={formData.name}
              onChange={handleInputChange}
              className="border p-3 shadow-md bg-gray-800 text-gray-200 border-gray-700 rounded-lg w-full focus:ring-2 focus:ring-purple-500 placeholder-gray-400"
              type="text"
              placeholder="Nombre completo"
              autoComplete="name"
              required
            />
          )}

          {/* Campo de correo electrónico */}
          <input
            id="email"
            value={formData.email}
            onChange={handleInputChange}
            className="border p-3 shadow-md bg-gray-800 text-gray-200 border-gray-700 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform duration-300 placeholder-gray-400"
            type="email"
            placeholder="Correo Electrónico"
            required
          />

          {/* Campo de contraseña */}
          <input
            id="password"
            value={formData.password}
            onChange={handleInputChange}
            className="border p-3 shadow-md bg-gray-800 text-gray-200 border-gray-700 rounded-lg w-full focus:ring-2 focus:ring-blue-500 transition transform duration-300 placeholder-gray-400"
            type="password"
            placeholder={isLoginMode ? "Contraseña" : "Contraseña (mínimo 8 caracteres)"}
            minLength={isLoginMode ? undefined : 8}
            autoComplete={isLoginMode ? "current-password" : "new-password"}
            required
          />

          {isLoginMode && esDemo && (
            <div className="rounded-xl bg-yellow-100 p-4 text-sm text-yellow-900 space-y-2">
              <p className="font-bold">Cuentas de prueba (datos ficticios)</p>
              {CUENTAS_DEMO.map((c) => (
                <div key={c.rol} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-semibold">{c.rol}:</span>
                  <code>{c.email}</code> / <code>{c.clave}</code>
                  <button
                    type="button"
                    onClick={() => setFormData({ name: '', email: c.email, password: c.clave })}
                    className="rounded-md bg-green-700 px-2 py-1 text-xs font-bold text-white hover:bg-green-800"
                  >
                    Usar esta cuenta
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Botón de envío */}
          <button
            className={`w-full p-3 mt-4 text-white rounded-lg hover:scale-105 transition-all transform duration-300 shadow-lg focus:outline-none focus:ring-2 ${
              isLoginMode
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:bg-cyan-600 focus:ring-blue-500'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:bg-pink-600 focus:ring-purple-500'
            }`}
            type="submit"
          >
            {isLoginMode ? 'INICIAR SESIÓN' : 'REGISTRARSE'}
          </button>
        </form>

        {/* Cambiar entre iniciar sesión y registrarse */}
        <div className="flex flex-col mt-4 text-sm text-center text-white">
          <p>
            {isLoginMode ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
            <button
              className="text-blue-400 transition hover:underline"
              onClick={toggleMode}
            >
              {isLoginMode ? 'Regístrate' : 'Inicia Sesión'}
            </button>
          </p>
          {/* Botón para regresar al inicio */}
          <p className="mt-4">
            <button
              className="text-green-400 transition hover:underline flex items-center justify-center"
              onClick={() => router.push('/')}
            >
              Regresar al Inicio
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
