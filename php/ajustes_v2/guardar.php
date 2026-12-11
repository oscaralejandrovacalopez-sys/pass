<?php
/**
 * Guarda (o actualiza) el conteo de los materiales que manda la pantalla.
 *
 * Modelo compartido: hay UNA fila activa por (material, mes), la haya creado
 * quien la haya creado. Si dos personas capturan el mismo material, la segunda
 * actualiza la misma fila: no se duplica nada y el stock se cierra una sola vez.
 * Todo queda en la bitácora (tb_ajuste_log) con quién, cuándo y qué valor.
 *
 * Entrada:  { "items": [ { "id": 123, "valor": 45.5 }, ... ],
 *             "motivo": "captura" | "todo_cuadra" | "ajuste_manual" }
 * Salida :  { ok, guardados, sin_cambio, kpis, presencia }
 */
declare(strict_types=1);

require_once __DIR__ . '/comun.php';

$sesion  = aj_sesion($connection);
$almacen = aj_almacen($connection, $sesion['almacen_id']);
$mes     = aj_id_mes_hoy($connection);

if ($sesion['solo_lectura']) {
    aj_error('sin_permiso_para_contar', 403);
}

$cuerpo = aj_cuerpo();
$items = $cuerpo['items'] ?? null;
if (!is_array($items) || count($items) === 0) {
    aj_error('sin_items', 400);
}
if (count($items) > 5000) {
    aj_error('demasiados_items', 413);
}

$motivos = ['captura', 'todo_cuadra', 'ajuste_manual'];
$motivo = isset($cuerpo['motivo']) && in_array($cuerpo['motivo'], $motivos, true)
    ? (string) $cuerpo['motivo']
    : 'captura';

// Universo válido del almacén: stock y costo de referencia.
$st = $connection->prepare(
    "SELECT ID_MATERIAL, STOCK_ACTUAL, COSTO_UNITARIO
       FROM tb_material
      WHERE ID_ALMACEN = :al AND MATERIAL_ACTIVO = 1"
);
$st->execute([':al' => $almacen['id']]);
$universo = [];
foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $m) {
    $universo[(int) $m['ID_MATERIAL']] = [
        'stock' => aj_numero($m['STOCK_ACTUAL']),
        'costo' => aj_numero($m['COSTO_UNITARIO']),
    ];
}

$buscarActiva = $connection->prepare(
    "SELECT ID_AJUSTE_MOD, MATERIAL_NUEVO, ID_ADMIN
       FROM tb_ajuste_mod
      WHERE ID_MATERIAL = :mat AND ID_MES = :mes
        AND GUARDADO = 0 AND REVISADO = 1
      LIMIT 1
      FOR UPDATE"
);
$actualizar = $connection->prepare(
    "UPDATE tb_ajuste_mod
        SET MATERIAL_NUEVO = :nuevo,
            VALOR_ACTUAL   = :vact,
            ID_ADMIN       = :adm,
            FECHA_CAPTURA  = NOW()
      WHERE ID_AJUSTE_MOD = :ajuste"
);
$insertar = $connection->prepare(
    "INSERT INTO tb_ajuste_mod
        (ID_MATERIAL, ID_ADMIN, ID_MES, MATERIAL_ANTERIOR, MATERIAL_NUEVO,
         VALOR_ANTERIOR, VALOR_ACTUAL, REVISADO, GUARDADO, FECHA_CAPTURA)
     VALUES (:mat, :adm, :mes, :ant, :nuevo, :vant, :vact, 1, 0, NOW())"
);

$guardados = 0;
$sinCambio = 0;
$rechazados = [];

$connection->beginTransaction();
try {
    foreach ($items as $item) {
        $idMat = isset($item['id']) ? (int) $item['id'] : 0;
        if (!isset($universo[$idMat])) {
            $rechazados[] = ['id' => $idMat, 'motivo' => 'no_es_del_almacen'];
            continue;
        }

        $valorCrudo = $item['valor'] ?? null;
        if ($valorCrudo === null || $valorCrudo === '') {
            continue; // sin captura: no se toca
        }
        $valor = (float) $valorCrudo;
        if (!is_finite($valor) || $valor < 0 || $valor > 100000000) {
            $rechazados[] = ['id' => $idMat, 'motivo' => 'valor_invalido'];
            continue;
        }
        $costo = $universo[$idMat]['costo'];
        $valorTotal = aj_numero($valor * $costo);

        $buscarActiva->execute([':mat' => $idMat, ':mes' => $mes['id']]);
        $activa = $buscarActiva->fetch(PDO::FETCH_ASSOC);
        $buscarActiva->closeCursor();

        if ($activa) {
            $idAjuste = (int) $activa['ID_AJUSTE_MOD'];
            $previo = $activa['MATERIAL_NUEVO'] === null ? null : aj_numero($activa['MATERIAL_NUEVO']);
            if ($previo !== null && abs($previo - $valor) < 0.0005) {
                $sinCambio++;
                continue;
            }
            $actualizar->execute([
                ':nuevo'  => $valor,
                ':vact'   => $valorTotal,
                ':adm'    => $sesion['id'],
                ':ajuste' => $idAjuste,
            ]);
            aj_log($connection, $idAjuste, $idMat, $mes['id'], $almacen['id'], $sesion['id'],
                $motivo, $previo, $valor);
            $guardados++;
            continue;
        }

        try {
            $insertar->execute([
                ':mat'   => $idMat,
                ':adm'   => $sesion['id'],
                ':mes'   => $mes['id'],
                ':ant'   => $universo[$idMat]['stock'],
                ':nuevo' => $valor,
                ':vant'  => aj_numero($universo[$idMat]['stock'] * $costo),
                ':vact'  => $valorTotal,
            ]);
            $idAjuste = (int) $connection->lastInsertId();
            aj_log($connection, $idAjuste, $idMat, $mes['id'], $almacen['id'], $sesion['id'],
                $motivo, null, $valor);
            $guardados++;
        } catch (PDOException $e) {
            // Carrera: otra persona insertó la fila activa entre el SELECT y el
            // INSERT. El índice uq_ajuste_activo la rechaza (1062); se actualiza.
            if ((string) $e->getCode() !== '23000') {
                throw $e;
            }
            $buscarActiva->execute([':mat' => $idMat, ':mes' => $mes['id']]);
            $activa = $buscarActiva->fetch(PDO::FETCH_ASSOC);
            $buscarActiva->closeCursor();
            if (!$activa) {
                throw $e;
            }
            $idAjuste = (int) $activa['ID_AJUSTE_MOD'];
            $actualizar->execute([
                ':nuevo'  => $valor,
                ':vact'   => $valorTotal,
                ':adm'    => $sesion['id'],
                ':ajuste' => $idAjuste,
            ]);
            aj_log($connection, $idAjuste, $idMat, $mes['id'], $almacen['id'], $sesion['id'],
                $motivo, null, $valor, 'carrera_actualizada');
            $guardados++;
        }
    }
    $connection->commit();
} catch (Throwable $e) {
    $connection->rollBack();
    error_log('[ajustes_v2 guardar] ' . $e->getMessage());
    aj_error('no_se_pudo_guardar', 500);
}

aj_responder([
    'ok' => true,
    'guardados' => $guardados,
    'sin_cambio' => $sinCambio,
    'rechazados' => $rechazados,
    'kpis' => aj_kpis($connection, $almacen['id'], $mes['id']),
    'presencia' => aj_presencia($connection, $almacen['id'], $mes['id']),
]);
