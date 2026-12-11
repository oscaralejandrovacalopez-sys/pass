-- ============================================================
-- SIAM Herramientas · actualizacion 1.2
--   * Separa la ubicacion en dos campos:
--       UBICACION          -> almacen / nave (tb_herr_ubicacion)
--       UBICACION_ESTANTE  -> estante de SIAM (tb_ubicacion)
--   * Mueve los valores viejos "ESTANTE ..." al campo de estante.
-- Es idempotente: se puede ejecutar varias veces sin perder datos.
-- ============================================================

/* 1. Nueva columna de estante ---------------------------------- */
ALTER TABLE tb_herr_herramienta
    ADD COLUMN IF NOT EXISTS UBICACION_ESTANTE VARCHAR(120) NULL AFTER UBICACION;

/* 2. Los valores viejos del tipo "ESTANTE A-5 · NIVEL 2" pasan al estante */
UPDATE tb_herr_herramienta
   SET UBICACION_ESTANTE = UBICACION,
       UBICACION = NULL
 WHERE UBICACION LIKE 'ESTANTE %'
   AND (UBICACION_ESTANTE IS NULL OR UBICACION_ESTANTE = '');

/* 2-b. Limpia del catalogo de almacenes los estantes que se colaron */
DELETE FROM tb_herr_ubicacion WHERE NOMBRE LIKE 'ESTANTE %';

/* 3. Indice para filtrar por almacen o estante ----------------- */
SET @existe_indice = (
    SELECT COUNT(*) FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'tb_herr_herramienta'
       AND INDEX_NAME = 'idx_herr_herramienta_ubicacion'
);

SET @sentencia = IF(
    @existe_indice = 0,
    'ALTER TABLE tb_herr_herramienta ADD INDEX idx_herr_herramienta_ubicacion (UBICACION, UBICACION_ESTANTE)',
    'DO 0'
);

PREPARE stmt FROM @sentencia;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

/* 4. Asegura el catalogo de almacenes -------------------------- */
INSERT IGNORE INTO tb_herr_ubicacion (NOMBRE, ACTIVO, CREADO_EN) VALUES
('NAVE 1', 1, NOW()),
('NAVE 2.1', 1, NOW()),
('NAVE 2.2', 1, NOW()),
('NAVE 2.3', 1, NOW()),
('NAVE 2.4', 1, NOW()),
('NAVE 2.5', 1, NOW());

/* 5. Resumen --------------------------------------------------- */
SELECT
    COUNT(*) AS herramientas,
    SUM(UBICACION IS NOT NULL AND UBICACION <> '') AS con_almacen,
    SUM(UBICACION_ESTANTE IS NOT NULL AND UBICACION_ESTANTE <> '') AS con_estante
FROM tb_herr_herramienta;
