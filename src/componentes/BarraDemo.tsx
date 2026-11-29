// Barra superior que solo aparece en la demo pública (NEXT_PUBLIC_DEMO=1):
// lleva al inicio de sesión del panel de administración o al de cliente.
import Link from 'next/link';
import { esDemo } from './AvisoDemo';

const boton: React.CSSProperties = {
  display: 'inline-block', padding: '5px 14px', borderRadius: 999, textDecoration: 'none', fontWeight: 700,
};

export default function BarraDemo() {
  if (!esDemo) return null;
  return (
    <div
      style={{
        background: '#0f172a', color: '#fff', font: '600 13px/1.4 system-ui, Segoe UI, Arial, sans-serif',
        padding: '8px 14px', display: 'flex', flexWrap: 'wrap', gap: '8px 14px',
        alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      }}
    >
      <span>🧪 Demo de portafolio: pruébala por dentro</span>
      <Link href="/login?volver=/admin/pedidos" style={{ ...boton, background: '#facc15', color: '#111' }}>
        🔐 Panel de administración
      </Link>
      <Link href="/login" style={{ ...boton, border: '1px solid rgba(255,255,255,.6)', color: '#fff' }}>
        🛒 Entrar como cliente
      </Link>
    </div>
  );
}
