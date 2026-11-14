-- =============================================================
-- Tienda Virtual: esquema y datos de DEMOSTRACIÓN (ficticios)
--   Cliente de prueba: cliente@demo.local / Cliente123!
-- =============================================================
CREATE DATABASE IF NOT EXISTS dbtiendavirtual CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dbtiendavirtual;
SET NAMES utf8mb4;

CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  `contraseña` VARCHAR(255) NOT NULL,
  rol VARCHAR(30) NOT NULL DEFAULT 'cliente',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorias (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre_categoria VARCHAR(100) NOT NULL
);

CREATE TABLE proveedores (
  id_proveedor INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  telefono VARCHAR(30) NULL,
  email VARCHAR(150) NULL
);

CREATE TABLE productos (
  id_producto INT AUTO_INCREMENT PRIMARY KEY,
  nombre_producto VARCHAR(150) NOT NULL,
  descripcion TEXT NULL,
  precio_unidad DECIMAL(10,2) NOT NULL,
  unidad_medida VARCHAR(50) NULL,
  stock INT DEFAULT 0,
  imagen VARCHAR(255) NULL,
  id_categoria INT NULL,
  id_proveedor INT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria) ON DELETE SET NULL,
  FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor) ON DELETE SET NULL
);

CREATE TABLE servicios (
  id_servicio INT AUTO_INCREMENT PRIMARY KEY,
  nombre_servicio VARCHAR(150) NOT NULL,
  descripcion TEXT NULL,
  precio DECIMAL(10,2) NOT NULL,
  duracion VARCHAR(60) NOT NULL,
  tipo_servicio VARCHAR(60) NOT NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE carrito_compras (
  id_carrito INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

CREATE TABLE detalles_carrito (
  id_detalle INT AUTO_INCREMENT PRIMARY KEY,
  id_carrito INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  precio_unitario DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (id_carrito) REFERENCES carrito_compras(id_carrito) ON DELETE CASCADE,
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE
);

CREATE TABLE pedidos (
  id_pedido INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100), apellidos VARCHAR(100), telefono VARCHAR(30), email VARCHAR(150),
  direccion VARCHAR(255), provincia VARCHAR(100), distrito VARCHAR(100), codigoPostal VARCHAR(20),
  metodoPago VARCHAR(30), comprobantePago VARCHAR(255), estado VARCHAR(30) DEFAULT 'pendiente',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------- Datos de demostración ----------
INSERT INTO usuarios (id_usuario, nombre, email, `contraseña`, rol) VALUES
 (1, 'Cliente Demo', 'cliente@demo.local', '$2a$10$JYtbSPxxJe1Sd9Uh6gwEveB7XrdYS/9ew9EOOVJ1fUZ0OQhGJZw2K', 'cliente');

INSERT INTO categorias (id_categoria, nombre_categoria) VALUES
 (1, 'Tubérculos y granos'), (2, 'Hortalizas'), (3, 'Animales menores'), (4, 'Plantas y flores');

INSERT INTO proveedores (id_proveedor, nombre, telefono, email) VALUES
 (1, 'Asociación Agraria Demo', '900000001', 'agro@demo.local'),
 (2, 'Granja Familiar Demo', '900000002', 'granja@demo.local');

INSERT INTO productos (nombre_producto, descripcion, precio_unidad, unidad_medida, stock, imagen, id_categoria, id_proveedor) VALUES
 ('Papa amarilla', 'Papa amarilla de altura, ideal para purés y causas.', 3.50, 'kg', 120, '/images/papa.jpg', 1, 1),
 ('Papa nativa', 'Variedades nativas cosechadas en la sierra.', 4.20, 'kg', 80, '/images/papa.jpeg', 1, 1),
 ('Choclo', 'Choclo tierno de grano grande.', 1.50, 'unidad', 200, '/images/choclo.jpeg', 1, 1),
 ('Col', 'Col fresca de huerta.', 2.00, 'unidad', 60, '/images/col.jpg', 2, 1),
 ('Lechuga', 'Lechuga crespa, cosecha del día.', 1.80, 'unidad', 70, '/images/lechuga.jpeg', 2, 1),
 ('Cebolla china', 'Atado de cebolla china.', 1.00, 'atado', 90, '/images/cebollaChina.webp', 2, 1),
 ('Cuy', 'Cuy criado en granja familiar.', 35.00, 'unidad', 25, '/images/cuy.jpeg', 3, 2),
 ('Gallina de chacra', 'Gallina criada al aire libre.', 40.00, 'unidad', 15, '/images/gallina.jpeg', 3, 2),
 ('Pollitos BB', 'Pollitos de un día para crianza.', 4.50, 'unidad', 150, '/images/pollitos.jpeg', 3, 2),
 ('Lechón', 'Lechón destetado para crianza.', 250.00, 'unidad', 5, '/images/chancho.jpeg', 3, 2),
 ('Flores de temporada', 'Ramo de flores de la zona.', 12.00, 'ramo', 30, '/images/flor.avif', 4, 1);

INSERT INTO servicios (nombre_servicio, descripcion, precio, duracion, tipo_servicio) VALUES
 ('Asesoría en cultivos', 'Visita técnica para mejorar el rendimiento de tu chacra.', 80.00, '2 horas', 'Agropecuario'),
 ('Vacunación de animales menores', 'Campaña de vacunación para cuyes y aves.', 50.00, '1 hora', 'Veterinario'),
 ('Análisis de suelo', 'Toma de muestras e informe de nutrientes.', 120.00, '1 semana', 'Agropecuario'),
 ('Delivery a domicilio', 'Entrega de tus compras en la puerta de tu casa.', 10.00, 'Mismo día', 'Logística');
