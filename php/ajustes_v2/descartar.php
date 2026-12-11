<?php
/**
 * Descarta las capturas propias que siguen abiertas (GUARDADO = 0 y el último
 * que guardó fui yo). Lo que capturó otra persona no se toca: ese conteo sigue
 * en pie para que su trabajo no se pierda.
 *
 * Entrada: { "confirmar": true }
 */
declare(strict_types=1);

require_once __DIR__ . '/comun.php';

$sesion  = aj_sesion($connection);
$almacen = aj_almacen($connection, $sesion['almacen_id']);
$mes     = aj_id_mes_hoy($connection);
$cuerpo  = aj_cuerpo();

if ($sesion['solo_lectura']) {
    aj_error('sin_permiso_para_descartar', 403);
}

$st = $connection->prepare(
    "SELECT COUNT(*) FROM tb_ajuste_mod A
       INNER JOIN tb_material M ON M.ID_MATERIAL = A.ID_MATERIAL
      WHERE A.ID_ADMIN = :adm AND A.ID_MES = :mes AND A.GUARDADO = 0
        AND M.ID_ALMACEN = :al AND M.MATERIAL_ACTIVO = 1"
);
$st->execute([':adm' => $sesion['id'], ':mes' => $mes['id'], ':al' => $almacen['id']]);
$filas = (int) $st->fetchColumn();

if ($filas === 0) {
    aj_error('no_hay_capturas_propias', 409);
}

if (empty($cuerpo['confirmar'])) {
    aj_responder(['ok' => true, 'requiere_confirmacion' => true, 'materiales' => $filas]);
}

$st = $connection->prepare(
    "SELECT A.ID_AJUSTE_MOD, A.ID_MATERIAL, A.MATERIAL_NUEVO
       FROM tb_ajuste_mod A
       INNER JOIN tb_material M ON M.ID_MATERIAL = A.ID_MATERIAL
      WHERE A.ID_ADMIN = :adm AND A.ID_MES = :mes AND A.GUARDADO = 0
        AND M.ID_ALMACEN = :al AND M.MATERIAL_ACTIVO = 1"
);
$st->execute([':adm' => $sesion['id'], ':mes' => $mes['id'], ':al' => $almacen['id']]);
$propias = $st->fetchAll(PDO::FETCH_ASSOC);

$connection->beginTransaction();
try {
    foreach ($propias as $f) {
        aj_log($connection, (int) $f['ID_AJUSTE_MOD'], (int) $f['ID_MATERIAL'], $mes['id'], $almacen['id'],
            $sesion['id'], 'descartar', $f['MATERIAL_NUEVO'] === null ? null : aj_numero($f['MATERIAL_NUEVO']), null);
    }
    $borrar = $connection->prepare(
        "DELETE A FROM tb_ajuste_mod A
           INNER JOIN tb_material M ON M.ID_MATERIAL = A.ID_MATERIAL
          WHERE A.ID_ADMIN = :adm AND A.ID_MES = :mes AND A.GUARDADO = 0
            AND M.ID_ALMACEN = :al AND M.MATERIAL_ACTIVO = 1"
    );
    $borrar->execute([':adm' => $sesion['id'], ':mes' => $mes['id'], ':al' => $almacen['id']]);
    $descartadas = $borrar->rowCount();
    $connection->commit();
} catch (Throwable $e) {
    $connection->rollBack();
    error_log('[ajustes_v2 descartar] ' . $e->getMessage());
    aj_error('no_se_pudo_descartar', 500);
}

aj_responder([
    'ok' => true,
    'descartadas' => $descartadas,
    'kpis' => aj_kpis($connection, $almacen['id'], $mes['id']),
]);
