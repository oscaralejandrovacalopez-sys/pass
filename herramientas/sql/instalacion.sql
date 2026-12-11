-- ============================================================
--  SIAM Herramientas - esquema de base de datos
--  Base: bd_refacciones (la misma del SIAM)
--  Ejecutar una sola vez en phpMyAdmin o consola.
-- ============================================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS tb_herr_categoria (    ID_CATEGORIA INT UNSIGNED NOT NULL AUTO_INCREMENT,
    NOMBRE       VARCHAR(80)  NOT NULL,
    DESCRIPCION  VARCHAR(255) NULL,
    ACTIVO       TINYINT(1)   NOT NULL DEFAULT 1,
    CREADO_EN    DATETIME     NOT NULL,
    PRIMARY KEY (ID_CATEGORIA),
    UNIQUE KEY uq_herr_categoria_nombre (NOMBRE)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS tb_herr_ubicacion (
    ID_UBICACION INT UNSIGNED NOT NULL AUTO_INCREMENT,
    NOMBRE       VARCHAR(80) NOT NULL,
    ACTIVO       TINYINT(1)  NOT NULL DEFAULT 1,
    CREADO_EN    DATETIME    NOT NULL,
    PRIMARY KEY (ID_UBICACION),
    UNIQUE KEY uq_herr_ubicacion_nombre (NOMBRE)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS tb_herr_herramienta (
    ID_HERRAMIENTA     INT UNSIGNED NOT NULL AUTO_INCREMENT,
    CODIGO             VARCHAR(40)  NOT NULL,
    CODIGO_QR          VARCHAR(60)  NULL,
    NOMBRE             VARCHAR(120) NOT NULL,
    DESCRIPCION        VARCHAR(255) NULL,
    ID_CATEGORIA       INT UNSIGNED NULL,
    MARCA              VARCHAR(80)  NULL,
    MODELO             VARCHAR(80)  NULL,
    NUM_SERIE          VARCHAR(80)  NULL,
    UBICACION          VARCHAR(80)  NULL,   -- almacen / nave (tb_herr_ubicacion)
    UBICACION_ESTANTE  VARCHAR(120) NULL,   -- estante de SIAM (tb_ubicacion)
    ESTADO             ENUM('DISPONIBLE','PRESTADA','MANTENIMIENTO','BAJA') NOT NULL DEFAULT 'DISPONIBLE',
    SEMAFORO           ENUM('VERDE','AMARILLO','ROJO') NOT NULL DEFAULT 'VERDE',
    ID_USUARIO_ACTUAL  INT(11)      NULL,
    FECHA_PRESTAMO     DATETIME     NULL,
    FECHA_LIMITE       DATETIME     NULL,
    CALIBRACION        DATE         NULL,
    PERIODICIDAD_SEMANAS TINYINT UNSIGNED NOT NULL,
    NOTAS              TEXT         NULL,
    ACTIVO             TINYINT(1)   NOT NULL DEFAULT 1,
    FECHA_BAJA         DATETIME     NULL,
    CREADO_EN          DATETIME     NOT NULL,
    ACTUALIZADO_EN     DATETIME     NOT NULL,
    PRIMARY KEY (ID_HERRAMIENTA),
    UNIQUE KEY uq_herr_herramienta_codigo (CODIGO),
    UNIQUE KEY uq_herr_herramienta_qr (CODIGO_QR),
    KEY idx_herr_herramienta_estado (ESTADO),
    KEY idx_herr_herramienta_usuario (ID_USUARIO_ACTUAL),
    KEY idx_herr_herramienta_categoria (ID_CATEGORIA),
    CONSTRAINT fk_herr_herramienta_categoria FOREIGN KEY (ID_CATEGORIA)
        REFERENCES tb_herr_categoria (ID_CATEGORIA) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_herr_herramienta_usuario FOREIGN KEY (ID_USUARIO_ACTUAL)
        REFERENCES tb_usuario (ID_USUARIO) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT chk_herr_periodicidad CHECK (PERIODICIDAD_SEMANAS BETWEEN 1 AND 520)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS tb_herr_movimiento (
    ID_MOVIMIENTO     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    ID_HERRAMIENTA    INT UNSIGNED NOT NULL,
    ID_USUARIO        INT(11)      NULL,
    TIPO              ENUM('ALTA','PRESTAMO','DEVOLUCION','MANTENIMIENTO','REACTIVACION','BAJA','EDICION') NOT NULL,
    ESTADO_RESULTANTE ENUM('DISPONIBLE','PRESTADA','MANTENIMIENTO','BAJA') NULL,
    SEMAFORO          ENUM('VERDE','AMARILLO','ROJO') NULL,
    FECHA             DATETIME     NOT NULL,
    FECHA_LIMITE      DATETIME     NULL,
    OBSERVACIONES     VARCHAR(255) NULL,
    ID_ADMIN          INT(11)      NULL,
    USUARIO_ADMIN     VARCHAR(80)  NULL,
    PRIMARY KEY (ID_MOVIMIENTO),
    KEY idx_herr_movimiento_fecha (FECHA),
    KEY idx_herr_movimiento_herramienta (ID_HERRAMIENTA, FECHA),
    KEY idx_herr_movimiento_usuario (ID_USUARIO, FECHA),
    KEY idx_herr_movimiento_tipo (TIPO, FECHA),
    CONSTRAINT fk_herr_movimiento_herramienta FOREIGN KEY (ID_HERRAMIENTA)
        REFERENCES tb_herr_herramienta (ID_HERRAMIENTA) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_herr_movimiento_usuario FOREIGN KEY (ID_USUARIO)
        REFERENCES tb_usuario (ID_USUARIO) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Ubicaciones iniciales (puedes agregar mas desde Administracion).
INSERT IGNORE INTO tb_herr_ubicacion (NOMBRE, ACTIVO, CREADO_EN) VALUES
('NAVE 1', 1, NOW()),
('NAVE 2.1', 1, NOW()),
('NAVE 2.2', 1, NOW()),
('NAVE 2.3', 1, NOW()),
('NAVE 2.4', 1, NOW()),
('NAVE 2.5', 1, NOW());

-- Categorias iniciales (puedes cambiarlas desde Administracion).
INSERT IGNORE INTO tb_herr_categoria (NOMBRE, DESCRIPCION, ACTIVO, CREADO_EN) VALUES
('Herramienta manual', 'Llaves, desarmadores, pinzas y dados', 1, NOW()),
('Torque', 'Llaves de torque y torquimetros', 1, NOW()),
('Medicion', 'Calibradores, micrometros y comparadores', 1, NOW()),
('Electrica', 'Multimetros y pinzas amperimetricas', 1, NOW()),
('Neumatica', 'Pistolas, racores y manometros', 1, NOW()),
('Corte', 'Sierras, cortadores y cuchillas', 1, NOW());

-- ------------------------------------------------------------
-- Datos de ejemplo (opcional). Descomenta para probar la pantalla
-- y despues elimina las herramientas que no necesites.
-- ------------------------------------------------------------
-- INSERT INTO tb_herr_herramienta
-- (CODIGO, NOMBRE, DESCRIPCION, ID_CATEGORIA, MARCA, MODELO, NUM_SERIE, UBICACION, UBICACION_ESTANTE, PERIODICIDAD_SEMANAS, ESTADO, ACTIVO, CREADO_EN, ACTUALIZADO_EN)
-- VALUES
-- ('HERR-0001', 'Llave de torque 1/2"', 'Rango 40-250 Nm', 2, 'Stanley', 'ST-200', 'TK-99120', 'NAVE 1', 'ESTANTE A-5 · NIVEL 2', 8, 'DISPONIBLE', 1, NOW(), NOW()),
-- ('HERR-0002', 'Calibrador digital 6"', 'Resolucion 0.01 mm', 3, 'Mitutoyo', '500-196-30', 'CA-55012', 'NAVE 2.1', 'ESTANTE B-1 · NIVEL 1', 52, 'DISPONIBLE', 1, NOW(), NOW()),
-- ('HERR-0003', 'Multimetro digital', 'True RMS, CAT III', 4, 'Fluke', '117', 'FL-33218', 'NAVE 2.2', 'ESTANTE C-3 · NIVEL 4', 52, 'DISPONIBLE', 1, NOW(), NOW()),
-- ('HERR-0004', 'Pistola neumatica 1/2"', 'Par maximo 600 Nm', 5, 'Ingersoll Rand', '231C', 'IR-12098', 'NAVE 1', 'ESTANTE D-2 · NIVEL 1', 4, 'DISPONIBLE', 1, NOW(), NOW()),
-- ('HERR-0005', 'Sierra de arco 12"', 'Marco ajustable', 6, 'Truper', '18152', 'TR-78219', 'NAVE 2.1', 'ESTANTE A-9 · NIVEL 3', 8, 'DISPONIBLE', 1, NOW(), NOW());
