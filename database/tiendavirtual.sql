-- =============================================================
-- TiendaVirtual (Computación + Agropecuaria) - esquema y datos DEMO
-- El repositorio original no incluía la base de datos: se reconstruyó
-- a partir de las consultas del código. Todos los datos son ficticios.
--   Administrador: admin@demo.local / Admin123!
--   Cliente:       cliente@demo.local / Cliente123!
-- =============================================================
CREATE DATABASE IF NOT EXISTS dbtiendavirtual CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dbtiendavirtual;
SET NAMES utf8mb4;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS solicitudes, detalle_pedidos, pedidos, detalles_carrito, carrito_compras, servicios, productos, proveedores, categorias, usuarios;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE usuarios (
  id_usuario   INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(100) NULL,
  email        VARCHAR(120) NOT NULL UNIQUE,
  `contraseña` VARCHAR(255) NOT NULL,
  rol          ENUM('cliente','admin') NOT NULL DEFAULT 'cliente',
  creado_en    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categorias (
  id_categoria     INT AUTO_INCREMENT PRIMARY KEY,
  nombre_categoria VARCHAR(80) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE proveedores (
  id_proveedor INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(120) NOT NULL,
  telefono     VARCHAR(20) NULL
) ENGINE=InnoDB;

CREATE TABLE productos (
  id_producto     INT AUTO_INCREMENT PRIMARY KEY,
  nombre_producto VARCHAR(120) NOT NULL,
  descripcion     TEXT NULL,
  precio_unidad   DECIMAL(10,2) NOT NULL,
  unidad_medida   VARCHAR(30) NULL,
  stock           INT NOT NULL DEFAULT 0,
  imagen          VARCHAR(255) NULL,
  id_categoria    INT NULL,
  id_proveedor    INT NULL,
  createdAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria) ON DELETE SET NULL,
  FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE servicios (
  id_servicio     INT AUTO_INCREMENT PRIMARY KEY,
  nombre_servicio VARCHAR(120) NOT NULL,
  descripcion     TEXT NULL,
  precio          DECIMAL(10,2) NOT NULL,
  duracion        VARCHAR(50) NOT NULL,
  tipo_servicio   VARCHAR(50) NOT NULL,
  fecha_creacion  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE carrito_compras (
  id_carrito INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  estado     ENUM('pendiente','comprado') NOT NULL DEFAULT 'pendiente',
  creado_en  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE detalles_carrito (
  id_carrito      INT NOT NULL,
  id_producto     INT NOT NULL,
  cantidad        INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id_carrito, id_producto),
  FOREIGN KEY (id_carrito) REFERENCES carrito_compras(id_carrito) ON DELETE CASCADE,
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE pedidos (
  id_pedido       INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario      INT NOT NULL,
  nombre          VARCHAR(100) NOT NULL,
  apellidos       VARCHAR(100) NOT NULL,
  telefono        VARCHAR(20) NOT NULL,
  email           VARCHAR(120) NOT NULL,
  direccion       VARCHAR(200) NOT NULL,
  provincia       VARCHAR(80) NOT NULL,
  distrito        VARCHAR(80) NOT NULL,
  codigoPostal    VARCHAR(10) NULL,
  metodoPago      VARCHAR(20) NOT NULL,
  referencia_pago VARCHAR(40) NOT NULL,
  comprobantePago VARCHAR(255) NULL,
  subtotal        DECIMAL(10,2) NOT NULL,
  descuento       DECIMAL(10,2) NOT NULL DEFAULT 0,
  total           DECIMAL(10,2) NOT NULL,
  estado          ENUM('pendiente','pagado','enviado','entregado','cancelado') NOT NULL DEFAULT 'pendiente',
  creado_en       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE detalle_pedidos (
  id_pedido       INT NOT NULL,
  id_producto     INT NULL,
  nombre_producto VARCHAR(120) NOT NULL,
  cantidad        INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE solicitudes (
  id_solicitud INT AUTO_INCREMENT PRIMARY KEY,
  tipo         ENUM('contacto','boletin') NOT NULL,
  area         VARCHAR(30) NOT NULL DEFAULT 'computacion',
  nombre       VARCHAR(100) NULL,
  email        VARCHAR(120) NOT NULL,
  mensaje      TEXT NULL,
  creado_en    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------- Datos de demostración ----------------
INSERT INTO usuarios (nombre, email, `contraseña`, rol) VALUES
 ('Administrador Demo', 'admin@demo.local', '$2a$10$GRMfjv7xm2kBv8468/vtSOu8jbeAkf89IA.UHVJeMkKsu0NM4jDk2', 'admin'),
 ('Cliente Demo', 'cliente@demo.local', '$2a$10$NJRTa/Trj0OgLAXzn6N0EOmQDApG6F3K2UIKJ/Yg0KxjIYxkKZQBm', 'cliente');

INSERT INTO categorias (id_categoria, nombre_categoria) VALUES
 (1,'Hortalizas'),(2,'Tubérculos y granos'),(3,'Animales menores'),(4,'Ganado'),(5,'Flores');

INSERT INTO proveedores (id_proveedor, nombre, telefono) VALUES
 (1,'Asociación Agraria Demo','900000101'),(2,'Granja Familiar Demo','900000102');

INSERT INTO productos (nombre_producto, descripcion, precio_unidad, unidad_medida, stock, imagen, id_categoria, id_proveedor) VALUES
 ('Lechuga criolla','Lechuga fresca cosechada el mismo día.',1.50,'unidad',120,'/images/lechuga.jpeg',1,1),
 ('Col','Col verde de hojas firmes, ideal para ensaladas y guisos.',2.00,'unidad',80,'/images/col.jpg',1,1),
 ('Cebolla china','Atado de cebolla china aromática.',1.00,'atado',150,'/images/cebollaChina.webp',1,1),
 ('Papa amarilla','Papa amarilla seleccionada de la sierra.',3.80,'kg',300,'/images/papa.jpeg',2,1),
 ('Choclo','Choclo tierno de grano grande.',2.50,'unidad',90,'/images/choclo.jpeg',2,1),
 ('Cuy vivo','Cuy de raza mejorada criado en granja.',35.00,'unidad',25,'/images/cuy.jpeg',3,2),
 ('Gallina de chacra','Gallina criada al aire libre.',38.00,'unidad',20,'/images/gallina.jpeg',3,2),
 ('Pollitos BB','Pollitos de un día para crianza.',4.50,'unidad',200,'/images/pollitos.jpeg',3,2),
 ('Cerdo en pie','Cerdo para engorde, peso aproximado 40 kg.',480.00,'unidad',5,'/images/chancho.jpeg',4,2),
 ('Flores de temporada','Ramo de flores frescas de la zona.',12.00,'ramo',40,'/images/flor.avif',5,1);

INSERT INTO servicios (nombre_servicio, descripcion, precio, duracion, tipo_servicio) VALUES
 ('Asesoría técnica en cultivos','Visita de un técnico para evaluar tu parcela y recomendar mejoras.',80.00,'2 horas','Asesoría'),
 ('Análisis de suelo','Toma de muestras y reporte de nutrientes con recomendaciones de abonado.',120.00,'5 días','Laboratorio'),
 ('Vacunación de animales menores','Campaña de vacunación para aves y cuyes a domicilio.',50.00,'1 hora','Sanidad animal'),
 ('Instalación de riego por goteo','Diseño e instalación básica de riego tecnificado.',650.00,'3 días','Infraestructura');
