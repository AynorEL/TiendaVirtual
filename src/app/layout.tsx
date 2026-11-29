// src/app/layout.tsx

import './globals.css';
import VisibilityHandler from '../componentes/VisibilityHandler';
import AvisoDemo, { esDemo } from '../componentes/AvisoDemo';
import BarraDemo from '../componentes/BarraDemo';

export const metadata = {
  title: 'Tienda Virtual',
  description: 'Tienda Virtual',
  // En la demo pública, que los buscadores no la indexen
  robots: esDemo ? { index: false, follow: false } : undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        {/* Incluir el componente cliente */}
        <VisibilityHandler />
        <BarraDemo />
        {children}
        <AvisoDemo />
      </body>
    </html>
  );
}
