// Aviso fijo que solo aparece en la demo pública (NEXT_PUBLIC_DEMO=1).
export const esDemo = process.env.NEXT_PUBLIC_DEMO === '1';

export default function AvisoDemo() {
  if (!esDemo) return null;
  return (
    <>
      <div style={{ height: 84 }} aria-hidden="true" />
      <div
        role="note"
        style={{
          position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 2147483000,
          background: '#1e3a8a', color: '#fff', textAlign: 'center', padding: '8px 14px',
          font: '600 13px/1.45 system-ui, Segoe UI, Arial, sans-serif', boxShadow: '0 -2px 8px rgba(0,0,0,.25)',
        }}
      >
        ⚠️ DEMO de portafolio de Aynor Espinoza · No es una tienda real · No ingreses datos reales · No se cobra dinero ·
        Cliente: <code>cliente@demo.local</code> / <code>Cliente123!</code> ·{' '}
        <a href="/login?volver=/admin/pedidos" style={{ color: '#facc15', textDecoration: 'underline' }}>
          Panel de administración
        </a>
        : <code>admin@demo.local</code> / <code>Admin123!</code> ·{' '}
        <a href="https://portafolio-five-flame-48.vercel.app" style={{ color: '#facc15', textDecoration: 'underline' }}>
          Ver portafolio
        </a>
      </div>
    </>
  );
}
