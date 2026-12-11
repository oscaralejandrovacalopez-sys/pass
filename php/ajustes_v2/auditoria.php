<?php
/**
 * Bitácora del ajuste del mes: quién guardó, cerró, descartó o puso "todo
 * cuadra", con valor anterior y nuevo. Solo lectura.
 *
 * Parámetros: ?limite=200 (máx 500)
 */
declare(strict_types=1);

require_once __DIR__ . '/comun.php';

$sesion  = aj_sesion($connection);
$almacen = aj_almacen($connection, $sesion['almacen_id']);
$mes     = aj_id_mes_hoy($connection);

$limite = isset($_GET['limite']) ? (int) $_GET['limite'] : 200;
$limite = max(1, min(500, $limite));

$acciones = [
    'guardar' => 'Guardó',
    'todo_cuadra' => 'Puso “todo cuadra”',
    'ajuste_manual' => 'Ajustó a mano',
    'cerrar' => 'Cerró el mes',
    'descartar' => 'Descartó',
];

if (!aj_tiene_log($connection)) {
    aj_responder([
        'ok' => true,
        'disponible' => false,
        'movimientos' => [],
        'presencia' => [],
        'nota' => 'Falta aplicar la migración 12 (tabla tb_ajuste_log).',
    ]);
}

$st = $connection->prepare(
    "SELECT L.ID_LOG, L.ID_MATERIAL, L.ID_ADMIN, L.ACCION, L.VALOR_ANTERIOR, L.VALOR_NUEVO,
            L.COMENTARIO, L.FECHA, A.NOMBRE_ADMIN, M.DESCRIPCION_MATERIAL, M.UNIDAD_MATERIAL
       FROM tb_ajuste_log L
       LEFT JOIN tb_admin A ON A.ID_ADMIN = L.ID_ADMIN
       LEFT JOIN tb_material M ON M.ID_MATERIAL = L.ID_MATERIAL
      WHERE L.ID_MES = :mes AND L.ID_ALMACEN = :al
      ORDER BY L.ID_LOG DESC
      LIMIT {$limite}"
);
$st->execute([':mes' => $mes['id'], ':al' => $almacen['id']]);

$movimientos = [];
foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $f) {
    $accion = (string) $f['ACCION'];
    $movimientos[] = [
        'id' => (int) $f['ID_LOG'],
        'material' => (int) $f['ID_MATERIAL'],
        'descripcion' => (string) ($f['DESCRIPCION_MATERIAL'] ?? ('Material ' . $f['ID_MATERIAL'])),
        'unidad' => (string) ($f['UNIDAD_MATERIAL'] ?? ''),
        'admin' => (int) $f['ID_ADMIN'],
        'nombre' => (string) ($f['NOMBRE_ADMIN'] ?? '—'),
        'accion' => $accion,
        'accion_texto' => $acciones[$accion] ?? $accion,
        'anterior' => $f['VALOR_ANTERIOR'] === null ? null : aj_numero($f['VALOR_ANTERIOR']),
        'nuevo' => $f['VALOR_NUEVO'] === null ? null : aj_numero($f['VALOR_NUEVO']),
        'comentario' => (string) ($f['COMENTARIO'] ?? ''),
        'fecha' => (string) $f['FECHA'],
    ];
}

$st = $connection->prepare(
    "SELECT L.ACCION, COUNT(*) AS n
       FROM tb_ajuste_log L
      WHERE L.ID_MES = :mes AND L.ID_ALMACEN = :al
      GROUP BY L.ACCION"
);
$st->execute([':mes' => $mes['id'], ':al' => $almacen['id']]);
$totales = [];
foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $f) {
    $totales[(string) $f['ACCION']] = (int) $f['n'];
}

aj_responder([
    'ok' => true,
    'disponible' => true,
    'acciones' => $acciones,
    'totales' => $totales,
    'movimientos' => $movimientos,
    'presencia' => aj_presencia($connection, $almacen['id'], $mes['id']),
]);
