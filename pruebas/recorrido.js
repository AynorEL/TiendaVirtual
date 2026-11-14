// Prueba del recorrido completo de TiendaVirtual en un celular emulado.
// Requiere: servidor en BASE_URL, base recién importada (database/tiendavirtual.sql),
// Playwright y el cliente mysql. Uso: node pruebas/recorrido.js
const { chromium, devices } = require('playwright');
const { execSync } = require('child_process');
const B = (process.env.BASE_URL || 'http://127.0.0.1:3100').replace(/\/$/, '');
const out = __dirname + '/../docs/capturas/';
const sql = (q) => execSync(`mysql -N ${process.env.MYSQL_ARGS || ''} dbtiendavirtual -e "${q}"`).toString().trim();
let fallos = 0;
const ok = (c, m) => { if (!c) fallos++; console.log((c ? 'OK   ' : 'FAIL ') + m); };

(async () => {
  const b = await chromium.launch();
  const errores = [];
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errores.push(p.url() + ' ' + e.message));
  p.on('console', (m) => m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text()) && errores.push(p.url() + ' ' + m.text()));

  // 1. Portada y área de Computación
  await p.goto(B + '/'); await p.waitForLoadState('networkidle');
  await p.screenshot({ path: out + 'movil-1-inicio.jpg', quality: 70 });
  await p.goto(B + '/computacion/soporteTecnico'); await p.waitForLoadState('networkidle');
  await p.screenshot({ path: out + 'movil-2-soporte-tecnico.jpg', quality: 70 });
  await p.goto(B + '/computacion/desarrolloSoftware');
  ok((await p.locator('a[href="/contacto"]').count()) >= 1, 'desarrollo de software enlaza a contacto');
  await p.goto(B + '/contacto');
  await p.fill('[aria-label=Nombre]', 'Empresa Demo'); await p.fill('[aria-label="Correo electrónico"]', 'empresa@demo.local');
  await p.fill('[aria-label=Mensaje]', 'Necesito soporte técnico para 5 computadoras.');
  await p.click('form button');
  await p.getByRole('status').waitFor();
  ok(sql("select count(*) from solicitudes where email='empresa@demo.local'") === '1', 'solicitud de servicio guardada en la base');

  // 2. Catálogo agropecuario sin sesión
  await p.goto(B + '/agropecuaria/productos'); await p.waitForLoadState('networkidle');
  ok((await p.locator('text=Papa amarilla').count()) > 0, 'catálogo visible sin iniciar sesión');
  await p.screenshot({ path: out + 'movil-3-catalogo.jpg', quality: 70 });
  await p.goto(B + '/agropecuaria/servicios'); await p.waitForLoadState('networkidle');
  ok((await p.locator('text=Análisis de suelo').count()) > 0, 'servicios agropecuarios cargan (antes no compilaba)');
  await p.screenshot({ path: out + 'movil-4-servicios-agro.jpg', quality: 70 });

  // 3. Intentar comprar sin sesión → login
  await p.goto(B + '/agropecuaria/productos'); await p.waitForLoadState('networkidle');
  await p.locator('div:has(> div > h3:text-is("Papa amarilla")) button:has-text("Agregar al Carrito")').click();
  await p.click('button:has-text("Añadir al Carrito")');
  await p.waitForURL('**/login**');
  ok(p.url().includes('volver='), 'pide iniciar sesión al agregar al carrito');

  // 4. Registro (antes imposible: faltaba el campo nombre)
  await p.click('button:has-text("Regístrate")');
  await p.fill('#name', 'Rosa Compradora'); await p.fill('#email', 'rosa@demo.local'); await p.fill('#password', 'Rosa12345');
  await p.click('form button[type=submit]');
  await p.waitForSelector('text=Registro exitoso'); await p.waitForTimeout(2300);
  ok(sql("select count(*) from usuarios where email='rosa@demo.local'") === '1', 'registro de cliente nuevo');

  // 5. Login y vuelta al catálogo
  await p.fill('#email', 'rosa@demo.local'); await p.fill('#password', 'Rosa12345');
  await p.click('form button[type=submit]');
  await p.waitForURL('**/agropecuaria/productos'); await p.waitForLoadState('networkidle');
  ok(true, 'login y regreso al catálogo');

  // 6. Agregar dos productos
  for (const [nombre, veces] of [['Papa amarilla', 2], ['Cuy vivo', 0]]) {
    await p.locator(`div:has(> div > h3:text-is("${nombre}")) button:has-text("Agregar al Carrito")`).click();
    for (let i = 0; i < veces; i++) await p.click('button:text-is("+")');
    await p.click('button:has-text("Añadir al Carrito")');
    await p.waitForSelector(`text=${nombre} se ha añadido`);
  }
  ok((await p.textContent('[data-testid=icono-carrito] span')).trim() === '2', 'contador del carrito = 2 productos');

  // 7. Carrito: cambiar cantidad, cupón
  await p.click('[data-testid=icono-carrito]'); await p.waitForURL('**/carrito');
  await p.waitForLoadState('networkidle'); await p.waitForSelector('[data-testid=item-carrito]');
  ok((await p.locator('[data-testid=item-carrito]').count()) === 2, 'carrito muestra 2 productos');
  await Promise.all([
    p.waitForResponse((r) => r.url().includes('/api/carrito') && r.request().method() === 'PUT'),
    p.locator('[data-testid=item-carrito]:has-text("Cuy vivo") button[aria-label="Agregar uno"]').click(),
  ]);
  await p.waitForTimeout(300);
  ok((await p.textContent('[data-testid=item-carrito]:has-text("Cuy vivo") [data-testid=cantidad]')).trim() === '2', 'aumentar cantidad de un producto (1 → 2)');
  await p.fill('#cupon', 'descuento10'); await p.click('button:has-text("Aplicar")');
  await p.screenshot({ path: out + 'movil-5-carrito.jpg', quality: 70, fullPage: true });
  // 3 kg papa × 3.80 + 2 cuy × 35 = 81.40 ; -10% = 73.26
  ok((await p.textContent('body')).includes('S/ 73.26'), 'total con cupón: S/ 73.26');

  // 8. Pago demo con Yape
  await p.click('button:has-text("Finalizar compra")');
  ok((await p.textContent('body')).includes('Modo demostración'), 'pantalla de pago marcada como demostración');
  ok((await p.locator('input[name=tarjeta], input[name=cvv]').count()) === 0, 'no se piden datos de tarjeta');
  await p.fill('[name=telefono]', '987654321'); await p.fill('[name=direccion]', 'Jr. Las Flores 123');
  await p.selectOption('[name=provincia]', 'Huancayo');
  await p.waitForFunction(() => document.querySelectorAll('select[name=distrito] option').length > 1);
  await p.selectOption('[name=distrito]', { index: 1 });
  await p.screenshot({ path: out + 'movil-6-pago-demo.jpg', quality: 70, fullPage: true });
  await p.click('button:has-text("Confirmar pedido")');
  await p.waitForSelector('[data-testid=pedido-confirmado]');
  await p.screenshot({ path: out + 'movil-7-pedido-confirmado.jpg', quality: 70, fullPage: true });
  const ped = sql("select id_pedido, estado, total from pedidos order by id_pedido desc limit 1").split('\t');
  ok(ped[1] === 'pendiente' && ped[2] === '73.26', `pedido #${ped[0]} guardado: ${ped[1]}, S/ ${ped[2]}`);
  ok(sql("select stock from productos where nombre_producto='Papa amarilla'") === '297', 'stock descontado (300 → 297)');
  ok(sql("select count(*) from detalles_carrito dc join carrito_compras c using(id_carrito) where c.estado='pendiente' and c.id_usuario=(select id_usuario from usuarios where email='rosa@demo.local')") === '0', 'carrito vaciado tras comprar');

  // 9. Mis pedidos
  await p.goto(B + '/mis-pedidos'); await p.waitForSelector('[data-testid=pedido]');
  ok((await p.textContent('[data-testid=estado-pedido]')).trim() === 'pendiente', 'mis pedidos muestra el pedido pendiente');

  // 10. Seguridad: el cliente no puede ver ni modificar lo del administrador
  const r = await p.evaluate(async () => (await fetch('/api/pedidos', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('token') }, body: JSON.stringify({ id_pedido: 1, estado: 'pagado' }) })).status);
  ok(r === 403, 'cliente no puede cambiar estados de pedidos (403)');
  const r2 = await p.evaluate(async () => (await fetch('/api/Crudproductos?id_producto=1', { method: 'DELETE', headers: { Authorization: 'Bearer ' + localStorage.getItem('token') } })).status);
  ok(r2 === 403, 'cliente no puede borrar productos (403)');

  // 11. Chatbot con datos reales
  await p.goto(B + '/agropecuaria/productos'); await p.waitForLoadState('networkidle');
  const bot = await p.evaluate(async () => (await (await fetch('/api/chatbot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: '¿cuánto cuesta la papa?' }) })).json()).message);
  ok(/Papa amarilla: S\/ 3\.80/.test(bot), 'chatbot responde con precio real: ' + bot);

  // 12. Administrador verifica el pago
  const a = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  a.on('pageerror', (e) => errores.push('admin ' + e.message));
  await a.goto(B + '/login');
  await a.fill('#email', 'admin@demo.local'); await a.fill('#password', 'Admin123!');
  await a.click('form button[type=submit]');
  await a.waitForURL('**/admin/pedidos'); await a.waitForSelector('[data-testid=pedido]');
  ok((await a.textContent('[data-testid=pendientes]')).trim() === '1', 'admin ve 1 pedido por verificar');
  ok((await a.locator('[data-testid=solicitud]').count()) === 1, 'admin ve la solicitud de servicio');
  await a.selectOption('[data-testid=cambiar-estado] >> nth=0', 'pagado');
  await a.waitForSelector('text=marcado como pagado');
  ok(sql(`select estado from pedidos where id_pedido=${ped[0]}`) === 'pagado', 'admin confirma el pago');
  await a.screenshot({ path: out + 'pc-1-admin-pedidos.jpg', quality: 70, fullPage: true });
  await a.goto(B + '/agropecuaria/CrudProductos'); await a.waitForLoadState('networkidle');
  await a.screenshot({ path: out + 'pc-2-admin-productos.jpg', quality: 70 });

  console.log('Errores de JavaScript:', errores.length ? errores.slice(0, 6) : 'ninguno');
  await b.close();
  process.exit(fallos ? 1 : 0);
})();
