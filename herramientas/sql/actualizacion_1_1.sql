-- ============================================================
--  SIAM Herramientas - actualizacion 1.1
--  Ejecutar UNA VEZ sobre una instalacion que ya tenia las
--  tablas de la version 1.0. Es seguro volver a ejecutarlo.
--  Requiere MariaDB 10.4 o superior (soporta IF NOT EXISTS).
-- ============================================================

SET NAMES utf8mb4;

-- 1. Catalogo de ubicaciones ---------------------------------
CREATE TABLE IF NOT EXISTS tb_herr_ubicacion (
    ID_UBICACION INT UNSIGNED NOT NULL AUTO_INCREMENT,
    NOMBRE       VARCHAR(80) NOT NULL,
    ACTIVO       TINYINT(1)  NOT NULL DEFAULT 1,
    CREADO_EN    DATETIME    NOT NULL,
    PRIMARY KEY (ID_UBICACION),
    UNIQUE KEY uq_herr_ubicacion_nombre (NOMBRE)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT IGNORE INTO tb_herr_ubicacion (NOMBRE, ACTIVO, CREADO_EN) VALUES
('NAVE 1', 1, NOW()),
('NAVE 2.1', 1, NOW()),
('NAVE 2.2', 1, NOW()),
('NAVE 2.3', 1, NOW()),
('NAVE 2.4', 1, NOW()),
('NAVE 2.5', 1, NOW());

-- Conserva las ubicaciones que ya estaban escritas en las herramientas.
INSERT IGNORE INTO tb_herr_ubicacion (NOMBRE, ACTIVO, CREADO_EN)
SELECT DISTINCT TRIM(UBICACION), 1, NOW()
  FROM tb_herr_herramienta
 WHERE UBICACION IS NOT NULL AND TRIM(UBICACION) <> '';

-- 2. Nuevas columnas de la herramienta -----------------------
ALTER TABLE tb_herr_herramienta
    ADD COLUMN IF NOT EXISTS CODIGO_QR VARCHAR(60) NULL AFTER CODIGO,
    ADD COLUMN IF NOT EXISTS SEMAFORO ENUM('VERDE','AMARILLO','ROJO') NOT NULL DEFAULT 'VERDE' AFTER ESTADO,
    ADD COLUMN IF NOT EXISTS PERIODICIDAD_SEMANAS TINYINT UNSIGNED NULL AFTER CALIBRACION,
    ADD COLUMN IF NOT EXISTS FECHA_BAJA DATETIME NULL AFTER ACTIVO;

ALTER TABLE tb_herr_herramienta
    ADD UNIQUE KEY IF NOT EXISTS uq_herr_herramienta_qr (CODIGO_QR);

-- 3. Semaforo en el historial --------------------------------
ALTER TABLE tb_herr_movimiento
    ADD COLUMN IF NOT EXISTS SEMAFORO ENUM('VERDE','AMARILLO','ROJO') NULL AFTER ESTADO_RESULTANTE;

-- 4. Codigos QR para las herramientas existentes -------------
UPDATE tb_herr_herramienta
   SET CODIGO_QR = CONCAT(CODIGO, '-', UPPER(SUBSTRING(REPLACE(UUID(), '-', ''), 1, 6)))
 WHERE CODIGO_QR IS NULL OR CODIGO_QR = '';

-- 5. Fecha de baja de las herramientas que ya estaban de baja
UPDATE tb_herr_herramienta
   SET FECHA_BAJA = ACTUALIZADO_EN
 WHERE ESTADO = 'BAJA' AND FECHA_BAJA IS NULL;

-- 6. Verificacion rapida -------------------------------------
SELECT COUNT(*) AS herramientas,
       SUM(CODIGO_QR IS NULL OR CODIGO_QR = '') AS sin_qr,
       SUM(ESTADO = 'BAJA') AS dadas_de_baja
  FROM tb_herr_herramienta;
