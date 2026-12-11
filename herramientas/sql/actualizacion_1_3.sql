-- ============================================================
-- SIAM Herramientas · actualizacion 1.3
--   1. La periodicidad de mantenimiento (semanas) pasa a ser OBLIGATORIA.
--   2. Rellena la periodicidad que faltaba con la que ya existe en el
--      calendario de mantenimientos (tb_maquina, formato HERRAMIENTAS).
--   3. Da de alta en el modulo las herramientas que solo existian en el
--      reporte de mantenimientos (MAQUINA DE SOLDAR TRUPER, TALADRO DE
--      COLUMNA SILVERLINE, etc.).
--
-- Es idempotente: se puede ejecutar varias veces sin duplicar nada.
-- ============================================================

/* ------------------------------------------------------------
 * 1. Periodicidad desde el calendario de mantenimientos
 * ---------------------------------------------------------- */
UPDATE tb_herr_herramienta h
  JOIN tb_maquina m ON m.CODIGO = h.CODIGO
  JOIN tb_mantenimiento t ON t.ID_MANTENIMIENTO = m.ID_MANTENIMIENTO
   SET h.PERIODICIDAD_SEMANAS = m.PERIODICIDAD_SEM
 WHERE t.NOMBRE_TABLA LIKE '%HERRAMIENTA%'
   AND m.PERIODICIDAD_SEM > 0
   AND (h.PERIODICIDAD_SEMANAS IS NULL OR h.PERIODICIDAD_SEMANAS = 0);

/* Instrumentos de medicion: calibracion anual si no hay dato en el calendario */
UPDATE tb_herr_herramienta
   SET PERIODICIDAD_SEMANAS = 52
 WHERE (PERIODICIDAD_SEMANAS IS NULL OR PERIODICIDAD_SEMANAS = 0)
   AND (NOMBRE LIKE '%multimetro%' OR NOMBRE LIKE '%multímetro%'
     OR NOMBRE LIKE '%calibrador%' OR NOMBRE LIKE '%torquimetro%'
     OR NOMBRE LIKE '%torquímetro%' OR NOMBRE LIKE '%micrometro%'
     OR NOMBRE LIKE '%micrómetro%');

/* Herramienta manual, kits, escaleras y accesorios: cada 8 semanas */
UPDATE tb_herr_herramienta
   SET PERIODICIDAD_SEMANAS = 8
 WHERE PERIODICIDAD_SEMANAS IS NULL OR PERIODICIDAD_SEMANAS = 0;

/* ------------------------------------------------------------
 * 2. Alta de las herramientas que solo estaban en el reporte
 * ---------------------------------------------------------- */
INSERT INTO tb_herr_herramienta
    (CODIGO, CODIGO_QR, NOMBRE, ID_CATEGORIA, UBICACION, ESTADO, SEMAFORO,
     PERIODICIDAD_SEMANAS, NOTAS, ACTIVO, CREADO_EN, ACTUALIZADO_EN)
SELECT x.CODIGO,
       CONCAT('CODIGO-', UPPER(SUBSTRING(SHA1(CONCAT('herr:', x.CODIGO)), 1, 6))),
       x.NOMBRE_EQUIPO,
       (SELECT ID_CATEGORIA FROM tb_herr_categoria WHERE NOMBRE = 'Electrica' LIMIT 1),
       'NAVE 1',
       'DISPONIBLE',
       'VERDE',
       IF(x.PERIODICIDAD_SEM > 0, x.PERIODICIDAD_SEM, 4),
       CONCAT('Importado del reporte de mantenimientos. ',
              IF(x.MAQUINA_ACTIVA = 1,
                 'Activo en el calendario.',
                 'Inactivo en el calendario: confirma si la herramienta sigue en el pañol.')),
       1, NOW(), NOW()
  FROM (
        SELECT m.CODIGO,
               MAX(m.NOMBRE_EQUIPO) AS NOMBRE_EQUIPO,
               MAX(m.PERIODICIDAD_SEM) AS PERIODICIDAD_SEM,
               MAX(m.MAQUINA_ACTIVA) AS MAQUINA_ACTIVA
          FROM tb_maquina m
          JOIN tb_mantenimiento t ON t.ID_MANTENIMIENTO = m.ID_MANTENIMIENTO
         WHERE t.NOMBRE_TABLA LIKE '%HERRAMIENTA%'
           AND m.CODIGO IS NOT NULL AND TRIM(m.CODIGO) <> ''
         GROUP BY m.CODIGO
       ) x
 WHERE NOT EXISTS (
        SELECT 1 FROM tb_herr_herramienta h WHERE h.CODIGO = x.CODIGO
       );

/* Movimiento de ALTA para las que se acaban de importar */
INSERT INTO tb_herr_movimiento
    (ID_HERRAMIENTA, ID_USUARIO, TIPO, ESTADO_RESULTANTE, SEMAFORO, FECHA,
     OBSERVACIONES, ID_ADMIN, USUARIO_ADMIN)
SELECT h.ID_HERRAMIENTA, NULL, 'ALTA', 'DISPONIBLE', h.SEMAFORO, h.CREADO_EN,
       'Alta importada del reporte de mantenimientos', NULL, 'sistema'
  FROM tb_herr_herramienta h
 WHERE h.NOTAS LIKE 'Importado del reporte de mantenimientos%'
   AND NOT EXISTS (
        SELECT 1 FROM tb_herr_movimiento v
         WHERE v.ID_HERRAMIENTA = h.ID_HERRAMIENTA AND v.TIPO = 'ALTA'
       );

/* ------------------------------------------------------------
 * 3. Periodicidad obligatoria a nivel de base de datos
 * ---------------------------------------------------------- */
ALTER TABLE tb_herr_herramienta
    MODIFY COLUMN PERIODICIDAD_SEMANAS TINYINT UNSIGNED NOT NULL;

SET @existe_check = (
    SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
     WHERE CONSTRAINT_SCHEMA = DATABASE()
       AND TABLE_NAME = 'tb_herr_herramienta'
       AND CONSTRAINT_NAME = 'chk_herr_periodicidad'
);

SET @sentencia_check = IF(
    @existe_check = 0,
    'ALTER TABLE tb_herr_herramienta ADD CONSTRAINT chk_herr_periodicidad CHECK (PERIODICIDAD_SEMANAS BETWEEN 1 AND 520)',
    'DO 0'
);

PREPARE stmt_check FROM @sentencia_check;
EXECUTE stmt_check;
DEALLOCATE PREPARE stmt_check;

/* ------------------------------------------------------------
 * 4. Resumen
 * ---------------------------------------------------------- */
SELECT
    COUNT(*) AS herramientas,
    SUM(PERIODICIDAD_SEMANAS IS NULL OR PERIODICIDAD_SEMANAS = 0) AS sin_periodicidad,
    MIN(PERIODICIDAD_SEMANAS) AS min_semanas,
    MAX(PERIODICIDAD_SEMANAS) AS max_semanas
FROM tb_herr_herramienta;

SELECT CODIGO, NOMBRE, PERIODICIDAD_SEMANAS, UBICACION, ESTADO
  FROM tb_herr_herramienta
 WHERE NOTAS LIKE 'Importado del reporte de mantenimientos%'
 ORDER BY CODIGO;
