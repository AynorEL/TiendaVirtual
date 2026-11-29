# Tienda Virtual: Computación y Agropecuaria

Autor y mantenimiento: **Aynor Espinoza León**.

**🔗 Demo en vivo:** [tienda-demo-laho.onrender.com](https://tienda-demo-laho.onrender.com/) ·
**Panel de administración:** [/admin/pedidos](https://tienda-demo-laho.onrender.com/login?volver=/admin/pedidos)
(`admin@demo.local` / `Admin123!`). La primera carga tarda ~1 minuto porque el servidor gratuito se duerme.

Tienda web con **Next.js 14, React, Tailwind CSS y MySQL/MariaDB**, con dos áreas:

- **Computación**: soporte técnico y desarrollo de software. Los formularios de contacto y del
  boletín guardan las solicitudes en la base de datos y el administrador las ve en su panel.
- **Agropecuaria**: catálogo de productos con búsqueda y categorías, servicios agropecuarios,
  carrito, compra y seguimiento de pedidos.

| Catálogo (celular) | Pago de demostración |
|---|---|
| ![Catálogo](docs/capturas/movil-3-catalogo.jpg) | ![Pago](docs/capturas/movil-6-pago-demo.jpg) |

## Recorrido de compra (probado de principio a fin)

1. Cualquiera puede ver el catálogo; para comprar se pide **registrarse o iniciar sesión**.
2. Se agregan productos al **carrito** (con control de stock), se cambian cantidades y se aplica
   el cupón `DESCUENTO10`.
3. En el **checkout** se eligen la provincia y el distrito de entrega y el método de pago.
4. Se crea el **pedido**: los precios y el stock se calculan en el servidor, se descuenta el stock
   y se vacía el carrito.
5. El cliente ve su pedido en **Mis pedidos** y el **administrador** confirma el pago.

## ⚠️ Pagos: modo demostración

No se cobra dinero ni se conecta con Yape, Plin, bancos ni pasarelas. **Nunca se piden datos de
tarjeta.** "Tarjeta" simula una aprobación inmediata; Yape y Plin dejan el pedido como *pendiente*
hasta que el administrador lo marca como *pagado*. Los números mostrados son ficticios y cada
operación se registra con el prefijo `DEMO-`.

## Cuentas de demostración (datos ficticios)

| Rol | Correo | Contraseña | Entra a |
|---|---|---|---|
| Administrador | `admin@demo.local` | `Admin123!` | `/admin/pedidos` y `/agropecuaria/CrudProductos` |
| Cliente | `cliente@demo.local` | `Cliente123!` | `/agropecuaria/productos` |

## Instalación

1. Base de datos: importa `database/tiendavirtual.sql` en phpMyAdmin o con
   `mysql < database/tiendavirtual.sql`. Crea la base `dbtiendavirtual` con datos de prueba.
2. Copia `.env.example` como `.env.local` y ajusta las credenciales y `JWT_SECRET`.
3. Instala las dependencias y ejecuta el proyecto:

```bash
npm install
```
```bash
npm run dev
```

Abre `http://localhost:3000`. Para producción: `npm run build` y luego `npm start`.

### Demo en Render

`render.yaml` configura el despliegue con `Dockerfile.render`. El contenedor incluye
MariaDB y carga `database/tiendavirtual.sql` con datos ficticios. Las compras son de
demostración y no realizan cobros. La sesión usa una clave aleatoria en cada arranque.

## Estructura

```
src/app/                 páginas (inicio, computacion/, agropecuaria/, carrito, login, mis-pedidos, admin/pedidos, contacto)
src/pages/api/           API: login, productos, servicios, carrito, pedidos, solicitudes, chatbot, Crudproductos
src/lib/auth.js          sesiones con JWT (servidor) · src/lib/sesion.ts (navegador)
src/componentes/         componentes compartidos
database/                esquema y datos de demostración
pruebas/recorrido.js     prueba automática del recorrido completo (23 verificaciones)
```

## Seguridad

- El carrito y los pedidos usan el usuario del **token**, no un ID enviado por el navegador.
- Solo el administrador puede crear, editar o borrar productos y cambiar estados de pedidos.
- Contraseñas cifradas con bcrypt; los precios y el stock se validan en el servidor.

## Pruebas

Con el servidor en marcha y la base recién importada:
```bash
BASE_URL=http://localhost:3000 node pruebas/recorrido.js
```
