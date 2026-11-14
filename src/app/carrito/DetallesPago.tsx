// src/app/carrito/DetallesPago.tsx

"use client";

import React, { useState, useEffect } from "react";
import {
  FaCcVisa,
  FaCcMastercard,
  FaCcAmex,
  FaCcDinersClub,
} from "react-icons/fa";
import { HashLoader } from "react-spinners";
import Image from "next/image";

// Definición de la interfaz para los productos
interface Producto {
  id_producto: number;
  nombre_producto: string;
  precio_unitario: number;
  cantidad: number;
}

// Definición de la interfaz para las props del componente
interface DetallesPagoProps {
  onConfirmarPago: () => void;
  productos: Producto[];
  total: number;
}

const DetallesPago: React.FC<DetallesPagoProps> = ({
  onConfirmarPago,
  productos,
  total,
}) => {
  // Estado para los datos del formulario
  const [formulario, setFormulario] = useState({
    nombre: "",
    apellidos: "",
    telefono: "",
    email: "",
    direccion: "",
    provincia: "",
    distrito: "",
    codigoPostal: "",
    metodoPago: "demo",
    tarjeta: "",
    expiracion: "",
    cvv: "",
    comprobantePago: null as File | null, // Estado para el archivo de comprobante de pago
  });

  // Estados para almacenar las provincias y los distritos filtrados
  const [provincias, setProvincias] = useState<any[]>([]);
  const [distritos, setDistritos] = useState<any[]>([]);
  const [tipoTarjeta, setTipoTarjeta] = useState<string>("");

  // Estado para mostrar el loader
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Efecto para cargar las provincias al montar el componente
  useEffect(() => {
    const cargarProvincias = async () => {
      try {
        const response = await fetch("/api/provincias");
        const data = await response.json();
        setProvincias(data);
      } catch (error) {
        console.error("Error al cargar provincias:", error);
      }
    };
    cargarProvincias();
  }, []);

  // Función para manejar el cambio en el formulario
  const manejarCambio = async (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormulario({
      ...formulario,
      [name]: value,
    });

    // Detectar el tipo de tarjeta al escribir el número
    if (name === "tarjeta") {
      detectarTipoTarjeta(value);
    }

    // Si el campo cambiado es la provincia, cargar los distritos correspondientes
    if (name === "provincia") {
      try {
        const response = await fetch(`/api/distritos?province_id=${value}`);
        const data = await response.json();
        setDistritos(data); // Establecer distritos filtrados
      } catch (error) {
        console.error("Error al cargar distritos:", error);
      }
    }
  };

  // Función para manejar la carga del comprobante de pago
  const manejarArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormulario({
        ...formulario,
        comprobantePago: e.target.files[0],
      });
    }
  };

  // Función para detectar el tipo de tarjeta de crédito
  const detectarTipoTarjeta = (numeroTarjeta: string) => {
    const visaRegex = /^4/;
    const mastercardRegex = /^5[1-5]|^2[2-7]/;
    const amexRegex = /^3[47]/;
    const dinersRegex = /^3(?:0[0-5]|[68])/;

    if (visaRegex.test(numeroTarjeta)) {
      setTipoTarjeta("visa");
    } else if (mastercardRegex.test(numeroTarjeta)) {
      setTipoTarjeta("mastercard");
    } else if (amexRegex.test(numeroTarjeta)) {
      setTipoTarjeta("amex");
    } else if (dinersRegex.test(numeroTarjeta)) {
      setTipoTarjeta("diners");
    } else {
      setTipoTarjeta(""); // Si no coincide con ninguna tarjeta
    }
  };

  // Función para manejar la confirmación del pago
  const manejarConfirmacion = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingPayment(true); // Mostrar el loader

    // Aquí puedes agregar validaciones adicionales antes de confirmar el pago
    // y enviar la información al backend para procesarla

    // Simular procesamiento de pago
    setTimeout(() => {
      setIsProcessingPayment(false); // Ocultar el loader
      onConfirmarPago();
    }, 3000); // Simulamos un retraso de 3 segundos
  };

  if (isProcessingPayment) {
    return (
      <div className="flex justify-center items-center h-screen">
        <HashLoader color="#36D7B7" size={80} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="flex flex-col md:grid md:grid-cols-3 gap-8 p-4 md:p-8 bg-white rounded-lg shadow-lg max-w-7xl mx-auto mt-8">
        {/* Resumen del Pedido */}
        <div className="p-4 border border-gray-300 rounded-lg bg-gray-50 shadow-md order-1 md:order-none">
          <h3 className="font-bold text-xl mb-4 text-gray-900">Tu Pedido</h3>
          <div className="space-y-4">
            {productos.map((producto) => (
              <div key={producto.id_producto} className="flex justify-between">
                <p>
                  {producto.nombre_producto} × {producto.cantidad}
                </p>
                <p>
                  S/.{" "}
                  {(producto.precio_unitario * producto.cantidad).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4">
            <p className="text-gray-600">Total:</p>
            <p className="font-bold text-xl text-gray-900">
              S/. {total.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Formulario de Facturación */}
        <div className="md:col-span-2 order-2 md:order-none">
          <h2 className="text-2xl md:text-3xl font-semibold mb-6 text-gray-900">
            Detalles de Facturación
          </h2>
          <form onSubmit={manejarConfirmacion} className="space-y-6">
            {/* Información personal */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input
                type="text"
                name="nombre"
                value={formulario.nombre}
                onChange={manejarCambio}
                placeholder="Nombre*"
                required
                className="border border-gray-300 rounded-lg p-3 w-full"
              />
              <input
                type="text"
                name="apellidos"
                value={formulario.apellidos}
                onChange={manejarCambio}
                placeholder="Apellidos*"
                required
                className="border border-gray-300 rounded-lg p-3 w-full"
              />
            </div>

            {/* Información de contacto */}
            <input
              type="email"
              name="email"
              value={formulario.email}
              onChange={manejarCambio}
              placeholder="Correo Electrónico*"
              required
              className="border border-gray-300 rounded-lg p-3 w-full"
            />
            <input
              type="text"
              name="telefono"
              value={formulario.telefono}
              onChange={manejarCambio}
              placeholder="Teléfono*"
              required
              className="border border-gray-300 rounded-lg p-3 w-full"
            />

            {/* Dirección de Facturación */}
            <input
              type="text"
              name="direccion"
              value={formulario.direccion}
              onChange={manejarCambio}
              placeholder="Dirección*"
              required
              className="border border-gray-300 rounded-lg p-3 w-full"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <select
                name="provincia"
                value={formulario.provincia}
                onChange={manejarCambio}
                required
                className="border border-gray-300 rounded-lg p-3 w-full"
              >
                <option value="">Selecciona una provincia</option>
                {provincias.map((provincia) => (
                  <option key={provincia.id} value={provincia.id}>
                    {provincia.name}
                  </option>
                ))}
              </select>

              <select
                name="distrito"
                value={formulario.distrito}
                onChange={manejarCambio}
                required
                className="border border-gray-300 rounded-lg p-3 w-full"
                disabled={!formulario.provincia}
              >
                <option value="">Selecciona un distrito</option>
                {distritos.map((distrito) => (
                  <option key={distrito.id} value={distrito.id}>
                    {distrito.name}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              name="codigoPostal"
              value={formulario.codigoPostal}
              onChange={manejarCambio}
              placeholder="Código Postal*"
              required
              className="border border-gray-300 rounded-lg p-3 w-full"
            />

            {/* Método de pago */}
            <div className="mt-6">
              <label className="block text-gray-700 font-bold mb-2">
                Selecciona el método de pago
              </label>
              <select
                name="metodoPago"
                value={formulario.metodoPago}
                onChange={manejarCambio}
                className="border border-gray-300 rounded-lg p-3 w-full"
              >
                <option value="demo">Pago simulado (demo)</option>
              </select>
            </div>

            {/* Demo de portafolio: no se piden datos de tarjeta ni se muestran cuentas reales */}
            <div className="mt-6 rounded-lg border border-amber-400 bg-amber-50 p-4 text-amber-900">
              <p className="font-bold">Esta tienda es una demo de portafolio.</p>
              <p>
                No se cobra dinero ni se piden datos de tarjeta. Usa datos inventados y pulsa
                &quot;Confirmar Pago&quot; para ver el flujo completo.
              </p>
            </div>

            <button
              type="submit"
              className="bg-green-500 text-white w-full py-3 rounded-lg hover:bg-green-600 transition"
            >
              Confirmar Pago
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DetallesPago;
