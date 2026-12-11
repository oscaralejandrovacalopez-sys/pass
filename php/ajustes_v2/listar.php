<?php
/**
 * Materiales activos del almacén activo + el conteo EN CURSO del mes, capturado
 * por cualquiera (conteo compartido). Devuelve quién fue el último que guardó
 * cada material para que la pantalla lo muestre. Solo lectura.
 */
declare(strict_types=1);

require_once __DIR__ . '/comun.php';

$sesion  = aj_sesion($connection);
$almacen = aj_almacen($connection, $sesion['almacen_id']);
$mes     = aj_id_mes_hoy($connection);

$st = $connection->prepare(
    "SELECT M.ID_MATERIAL, M.DESCRIPCION_MATERIAL, M.MARCA, M.MODELO, M.UNIDAD_MATERIAL,
            M.STOCK_ACTUAL, M.COSTO_UNITARIO,
            A.ID_AJUSTE_MOD, A.ID_ADMIN AS CONTADO_POR_ID, A.FECHA_CAPTURA,
            ADMIN.NOMBRE_ADMIN AS CONTADO_POR,
            A.MATERIAL_ANTERIOR, A.VALOR_ANTERIOR, A.MATERIAL_NUEVO, A.VALOR_ACTUAL
       FROM tb_material M
       LEFT JOIN tb_ajuste_mod A
              ON A.ID_MATERIAL = M.ID_MATERIAL
             AND A.ID_MES = :mes
             AND A.GUARDADO = 0
             AND A.REVISADO = 1
       LEFT JOIN tb_admin ADMIN ON ADMIN.ID_ADMIN = A.ID_ADMIN
      WHERE M.ID_ALMACEN = :al AND M.MATERIAL_ACTIVO = 1
      ORDER BY M.DESCRIPCION_MATERIAL, M.ID_MATERIAL"
);
$st->execute([':mes' => $mes['id'], ':al' => $almacen['id']]);

$filas = [];
foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $f) {
    $sistema = aj_numero($f['STOCK_ACTUAL']);
    $contado = $f['MATERIAL_NUEVO'] === null ? null : aj_numero($f['MATERIAL_NUEVO']);

    $filas[] = [
        'id'          => (int) $f['ID_MATERIAL'],
        'descripcion' => (string) $f['DESCRIPCION_MATERIAL'],
        'marca'       => (string) ($f['MARCA'] ?? ''),
        'modelo'      => (string) ($f['MODELO'] ?? ''),
        'unidad'      => (string) ($f['UNIDAD_MATERIAL'] ?? ''),
        'sistema'     => $sistema,
        'costo'       => aj_numero($f['COSTO_UNITARIO']),
        'contado'     => $contado,
        'contado_por' => $f['CONTADO_POR'] === null ? null : (string) $f['CONTADO_POR'],
        'contado_por_id' => $f['CONTADO_POR_ID'] === null ? null : (int) $f['CONTADO_POR_ID'],
        'contado_en'  => $f['FECHA_CAPTURA'] === null ? null : (string) $f['FECHA_CAPTURA'],
        'mio'         => $f['CONTADO_POR_ID'] !== null && (int) $f['CONTADO_POR_ID'] === $sesion['id'],
    ];
}

aj_responder([
    'ok' => true,
    'almacen' => $almacen,
    'mes' => [
        'id' => (int) $mes['id'],
        'dia' => (int) $mes['dia'],
        'mes' => (int) $mes['mes'],
        'anio' => (int) $mes['year'],
    ],
    'filas' => $filas,
]);
