<?php
/**
 * Contexto de la pantalla de ajuste: quién soy, qué almacén, qué mes, cómo va
 * el conteo compartido y quién más está capturando. Solo lectura.
 */
declare(strict_types=1);

require_once __DIR__ . '/comun.php';

$sesion  = aj_sesion($connection);
$almacen = aj_almacen($connection, $sesion['almacen_id']);
$mes     = aj_id_mes_hoy($connection);

$kpis = aj_kpis($connection, $almacen['id'], $mes['id']);

// Último ajuste cerrado del almacén (para el subtítulo del encabezado).
$st = $connection->prepare(
    "SELECT MAX(T1.ID_MES) AS ultimo_mes
       FROM tb_ajuste_mod T1
       INNER JOIN tb_material T2 ON T2.ID_MATERIAL = T1.ID_MATERIAL
      WHERE T2.ID_ALMACEN = :al AND T1.REVISADO = 2"
);
$st->execute([':al' => $almacen['id']]);
$ultimoIdMes = $st->fetchColumn();

$ultimoMes = null;
if (!empty($ultimoIdMes)) {
    $st = $connection->prepare("SELECT YEAR, MES, DIA FROM tb_mes WHERE ID_MES = :m LIMIT 1");
    $st->execute([':m' => (int) $ultimoIdMes]);
    $fila = $st->fetch(PDO::FETCH_ASSOC);
    if ($fila) {
        $ultimoMes = sprintf('%04d-%02d-%02d', $fila['YEAR'], $fila['MES'], $fila['DIA']);
    }
}

aj_responder([
    'ok' => true,
    'sesion' => $sesion,
    'almacen' => $almacen,
    'mes' => [
        'id' => (int) $mes['id'],
        'dia' => (int) $mes['dia'],
        'mes' => (int) $mes['mes'],
        'anio' => (int) $mes['year'],
    ],
    'kpis' => $kpis,
    'presencia' => aj_presencia($connection, $almacen['id'], $mes['id']),
    'bitacora' => aj_tiene_log($connection),
    'ultimo_ajuste' => $ultimoMes,
]);
