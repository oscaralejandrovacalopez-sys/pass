/* =====================================================================
   SIAM Herramientas - actualizacion 1.4
   Sincroniza el calendario de mantenimiento (visualizacion_reportes.html)
   con el estado real del pañol.

   A) Da de baja los mantenimientos que quedaban pendientes de las
      herramientas marcadas como BAJA (MAQUINA_ACTIVA = 0).
   B) Programa el calendario del año en curso a las herramientas ACTIVAS
      que no tenian ninguna semana programada (asi aparecen de inmediato
      en el calendario, sin esperar a que se regenere el año completo).

   Aplica sobre las tablas del SIAM: tb_maquina, tb_semana_mantenimiento
   y tb_reporte_mantenimiento. No borra nada: solo marca REPROGRAMADO = 1
   y agrega las semanas que faltaban. Se puede ejecutar varias veces.

   Requiere: actualizacion_1_3.sql (periodicidad obligatoria).
   ===================================================================== */

SET @periodo = YEAR(CURDATE());
SET @semana  = CEIL((DATEDIFF(CURDATE(), MAKEDATE(@periodo, 1))
                   + (DAYOFWEEK(MAKEDATE(@periodo, 1)) - 1) + 1) / 7);

SELECT CONCAT('Periodo ', @periodo, ', semana actual ', @semana) AS RESUMEN;

/* --- Semanas 1..52 del periodo en curso (solo si faltan) --------------- */
DROP TEMPORARY TABLE IF EXISTS tmp_semanas;
CREATE TEMPORARY TABLE tmp_semanas (semana INT PRIMARY KEY);
INSERT INTO tmp_semanas (semana) VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11),(12),(13),(14),(15),(16),(17),(18),(19),(20),(21),(22),(23),(24),(25),(26),(27),(28),(29),(30),(31),(32),(33),(34),(35),(36),(37),(38),(39),(40),(41),(42),(43),(44),(45),(46),(47),(48),(49),(50),(51),(52);

INSERT INTO tb_semana_mantenimiento (SEMANA, PERIODO)
SELECT s.semana, @periodo
  FROM tmp_semanas s
 WHERE NOT EXISTS (
       SELECT 1 FROM tb_semana_mantenimiento w
        WHERE w.PERIODO = @periodo AND w.SEMANA = s.semana
       );

/* --- A) Baja: cortar los mantenimientos pendientes --------------------- */
UPDATE tb_reporte_mantenimiento r
  INNER JOIN tb_semana_mantenimiento s ON s.ID_SEMANA = r.ID_SEMANA
  INNER JOIN tb_maquina m ON m.ID_MAQUINA = r.ID_MAQUINA
   SET r.REPROGRAMADO = 1
 WHERE r.REPROGRAMADO = 0
   AND m.ID_MANTENIMIENTO = 22
   AND (m.MAQUINA_ACTIVA = 0 OR m.MAQUINA_ACTIVA IS NULL)
   AND (s.PERIODO > @periodo OR (s.PERIODO = @periodo AND s.SEMANA >= @semana));

SELECT CONCAT('Mantenimientos pendientes cortados: ', ROW_COUNT()) AS RESULTADO_A;

/* --- B) Alta: programar las herramientas activas sin calendario -------- */
DROP TEMPORARY TABLE IF EXISTS tmp_falta;
CREATE TEMPORARY TABLE tmp_falta (
    ID_MAQUINA INT PRIMARY KEY,
    PERIODICIDAD_SEM INT NOT NULL
);

INSERT INTO tmp_falta (ID_MAQUINA, PERIODICIDAD_SEM)
SELECT m.ID_MAQUINA, GREATEST(COALESCE(m.PERIODICIDAD_SEM, 8), 1)
  FROM tb_maquina m
 WHERE m.ID_MANTENIMIENTO = 22
   AND m.MAQUINA_ACTIVA = 1
   AND NOT EXISTS (
       SELECT 1
         FROM tb_reporte_mantenimiento r
         INNER JOIN tb_semana_mantenimiento s ON s.ID_SEMANA = r.ID_SEMANA
        WHERE r.ID_MAQUINA = m.ID_MAQUINA
          AND s.PERIODO = @periodo
          AND r.REPROGRAMADO = 0
       );

DROP TEMPORARY TABLE IF EXISTS tmp_indice;
CREATE TEMPORARY TABLE tmp_indice (i INT PRIMARY KEY, ID_SEMANA INT NOT NULL);
INSERT INTO tmp_indice (i, ID_SEMANA)
SELECT ROW_NUMBER() OVER (ORDER BY w.SEMANA) - 1, w.ID_SEMANA
  FROM tb_semana_mantenimiento w
 WHERE w.PERIODO = @periodo;

DROP TEMPORARY TABLE IF EXISTS tmp_usuarios;
CREATE TEMPORARY TABLE tmp_usuarios (n INT PRIMARY KEY, ID_USUARIO INT NOT NULL);
INSERT INTO tmp_usuarios (n, ID_USUARIO)
SELECT ROW_NUMBER() OVER (ORDER BY u.ID_USUARIO), u.ID_USUARIO
  FROM tb_usuario u
 WHERE u.ACTIVO = 1 AND u.PUESTO = 'Herramental';

/* Si no hay personal de Herramental se usa el primer usuario activo. */
INSERT INTO tmp_usuarios (n, ID_USUARIO)
SELECT 1, (SELECT MIN(ID_USUARIO) FROM tb_usuario WHERE ACTIVO = 1)
 WHERE (SELECT COUNT(*) FROM tmp_usuarios) = 0
   AND (SELECT MIN(ID_USUARIO) FROM tb_usuario WHERE ACTIVO = 1) IS NOT NULL;

INSERT INTO tb_reporte_mantenimiento (ID_USUARIO, ID_SEMANA, ID_MAQUINA, REALIZADO)
SELECT u.ID_USUARIO, i.ID_SEMANA, f.ID_MAQUINA, 0
  FROM tmp_falta f
 INNER JOIN tmp_indice i
    ON i.i >= @semana - 1
   AND MOD(i.i - (@semana - 1), f.PERIODICIDAD_SEM) = 0
 INNER JOIN tmp_usuarios u
    ON u.n = MOD(FLOOR((i.i - (@semana - 1)) / f.PERIODICIDAD_SEM) + f.ID_MAQUINA,
                 (SELECT COUNT(*) FROM tmp_usuarios)) + 1;

SELECT CONCAT('Herramientas programadas: ', (SELECT COUNT(*) FROM tmp_falta),
              ' | semanas creadas: ', ROW_COUNT()) AS RESULTADO_B;

/* --- Diagnostico ------------------------------------------------------ */
SELECT m.ID_MAQUINA AS ID, m.CODIGO, LEFT(m.NOMBRE_EQUIPO, 34) AS HERRAMIENTA,
       m.MAQUINA_ACTIVA AS ACTIVA, m.PERIODICIDAD_SEM AS SEM,
       (SELECT COUNT(*) FROM tb_reporte_mantenimiento r
          INNER JOIN tb_semana_mantenimiento s ON s.ID_SEMANA = r.ID_SEMANA
         WHERE r.ID_MAQUINA = m.ID_MAQUINA AND s.PERIODO = @periodo
           AND r.REPROGRAMADO = 0) AS PENDIENTES
  FROM tb_maquina m
 WHERE m.ID_MANTENIMIENTO = 22
 ORDER BY PENDIENTES, m.ID_MAQUINA;

DROP TEMPORARY TABLE IF EXISTS tmp_semanas, tmp_falta, tmp_indice, tmp_usuarios;