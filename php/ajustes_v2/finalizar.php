<?php
/**
 * Cierra el conteo del mes y aplica al stock TODO lo que se capturó, lo haya
 * capturado quien lo haya capturado (conteo compartido).
 *
 * Qué hace, en una sola transacción:
 *   1. bloquea las filas activas del almacén y mes (GUARDADO = 0, REVISADO = 1);
 *   2. registra el movimiento de ajuste (entrada si sobra, salida si falta);
 *   3. actualiza tb_material.STOCK_ACTUAL con el valor contado;
 *   4. marca las filas como cerradas (GUARDADO = 1, REVISADO = 2);
 *   5. deja una línea por material en tb_ajuste_log.
 *
 * Los materiales que nadie contó NO se tocan: su stock se queda como estaba.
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
    aj_error('sin_permiso_para_cerrar', 403);
}

$abrir = $connection->prepare(
    "SELECT A.ID_AJUSTE_MOD, A.ID_MATERIAL, A.ID_ADMIN, A.MATERIAL_ANTERIOR, A.MATERIAL_NUEVO,
            A.VALOR_ANTERIOR, A.VALOR_ACTUAL, M.COSTO_UNITARIO
       FROM tb_ajuste_mod A
       INNER JOIN tb_material M ON M.ID_MATERIAL = A.ID_MATERIAL
      WHERE A.ID_MES = :mes AND A.GUARDADO = 0 AND A.REVISADO = 1
        AND M.ID_ALMACEN = :al AND M.MATERIAL_ACTIVO = 1
      ORDER BY A.ID_AJUSTE_MOD"
);

if (empty($cuerpo['confirmar'])) {
    // Anticipo del impacto, sin tocar nada.
    $abrir->execute([':mes' => $mes['id'], ':al' => $almacen['id']]);
    $filas = $abrir->fetchAll(PDO::FETCH_ASSOC);

    $conteo = aj_kpis($connection, $almacen['id'], $mes['id']);
    $porPersona = [];
    foreach ($filas as $f) {
        $id = (int) $f['ID_ADMIN'];
        if (!isset($porPersona[$id])) {
            $porPersona[$id] = ['id' => $id, 'materiales' => 0, 'nombre' => ''];
        }
        $porPersona[$id]['materiales']++;
    }
    if (count($porPersona) > 0) {
        $ids = array_keys($porPersona);
        $marcas = implode(',', array_fill(0, count($ids), '?'));
        $st = $connection->prepare("SELECT ID_ADMIN, NOMBRE_ADMIN FROM tb_admin WHERE ID_ADMIN IN ($marcas)");
        // Preparar con índices posicionales para evitar choques de tipos.
        $st->execute($ids);
        foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $a) {
            $porPersona[(int) $a['ID_ADMIN']]['nombre'] = (string) $a['NOMBRE_ADMIN'];
        }
    }

    $detalle = [];
    foreach ($filas as $f) {
        $anterior = aj_numero($f['MATERIAL_ANTERIOR']);
        $nuevo = aj_numero($f['MATERIAL_NUEVO']);
        $dPiezas = aj_numero($nuevo - $anterior);
        if (abs($dPiezas) > 0.0001) {
            $detalle[] = [
                'id' => (int) $f['ID_MATERIAL'],
                'anterior' => $anterior,
                'nuevo' => $nuevo,
                'dif_piezas' => $dPiezas,
                'dif_valor' => aj_numero(aj_numero($f['VALOR_ACTUAL']) - aj_numero($f['VALOR_ANTERIOR'])),
            ];
        }
    }
    usort($detalle, static function (array $a, array $b): int {
        return abs($b['dif_piezas']) <=> abs($a['dif_piezas']);
    });

    $st = $connection->prepare(
        "SELECT COUNT(*) FROM tb_ajuste_mod A
           INNER JOIN tb_material M ON M.ID_MATERIAL = A.ID_MATERIAL
          WHERE A.ID_MES = :mes AND A.GUARDADO = 1 AND A.REVISADO = 2
            AND M.ID_ALMACEN = :al AND M.MATERIAL_ACTIVO = 1"
    );
    $st->execute([':mes' => $mes['id'], ':al' => $almacen['id']]);
    $yaCerradas = (int) $st->fetchColumn();

    aj_responder([
        'ok' => true,
        'requiere_confirmacion' => true,
        'resumen' => [
            'materiales' => count($filas),
            'con_diferencia' => count($detalle),
            'dif_piezas' => $conteo['dif_piezas'],
            'dif_valor' => $conteo['dif_valor'],
            'pendientes' => $conteo['pendientes'],
            'personas' => array_values($porPersona),
        ],
        'detalle' => array_slice($detalle, 0, 50),
        'ya_cerradas' => $yaCerradas,
    ]);
}

// --- Cierre real --------------------------------------------------------
$insEntrada = $connection->prepare(
    "INSERT INTO tb_pedido_entrada
        (ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ, CONCEPTO)
     VALUES (:adm, :mat, :mes, :unidades, 0.00, 'N/A', 'N/A', 'Ajuste Material')"
);
$insSalida = $connection->prepare(
    "INSERT INTO tb_pedido_salida
        (ID_ADMIN, ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO, AREA_SOLICITANTE, LINEA, PROYECTO, CONCEPTO_SALIDA)
     VALUES (:adm, (SELECT ID_USUARIO FROM tb_usuario WHERE N_NOMINA = 1 LIMIT 1), :mat, :mes, :cantidad, 0.00, 'AJUSTE', 'OTRO', 'AJUSTE', 'Ajuste Salida')"
);
$updStock = $connection->prepare(
    "UPDATE tb_material SET STOCK_ACTUAL = :nuevo WHERE ID_MATERIAL = :mat AND ID_ALMACEN = :al AND MATERIAL_ACTIVO = 1"
);
$updAjuste = $connection->prepare(
    "UPDATE tb_ajuste_mod SET GUARDADO = 1, REVISADO = 2 WHERE ID_AJUSTE_MOD = :ajuste"
);

$difPiezas = 0.0;
$difValor = 0.0;
$aplicadas = 0;
$porPersonaAplicada = [];

$connection->beginTransaction();
try {
    $abrir->execute([':mes' => $mes['id'], ':al' => $almacen['id']]);
    $filas = $abrir->fetchAll(PDO::FETCH_ASSOC);

    if (count($filas) === 0) {
        $connection->rollBack();
        aj_error('no_hay_conteo_abierto', 409);
    }

    foreach ($filas as $f) {
        $mat = (int) $f['ID_MATERIAL'];
        $anterior = aj_numero($f['MATERIAL_ANTERIOR']);
        $nuevo = aj_numero($f['MATERIAL_NUEVO']);
        $dPiezas = aj_numero($nuevo - $anterior);
        $dValor = aj_numero(aj_numero($f['VALOR_ACTUAL']) - aj_numero($f['VALOR_ANTERIOR']));
        $autor = (int) $f['ID_ADMIN'];

        if (abs($dPiezas) > 0.0001) {
            if ($dPiezas > 0) {
                $insEntrada->execute([
                    ':adm' => $sesion['id'],
                    ':mat' => $mat,
                    ':mes' => $mes['id'],
                    ':unidades' => $dPiezas,
                ]);
            } else {
                $insSalida->execute([
                    ':adm' => $sesion['id'],
                    ':mat' => $mat,
                    ':mes' => $mes['id'],
                    ':cantidad' => abs($dPiezas),
                ]);
            }
        }

        $updStock->execute([':nuevo' => $nuevo, ':mat' => $mat, ':al' => $almacen['id']]);
        $updAjuste->execute([':ajuste' => (int) $f['ID_AJUSTE_MOD']]);

        aj_log($connection, (int) $f['ID_AJUSTE_MOD'], $mat, $mes['id'], $almacen['id'], $sesion['id'],
            'cerrar', $anterior, $nuevo, 'capturado_por_admin_' . $autor);

        $difPiezas += $dPiezas;
        $difValor += $dValor;
        $aplicadas++;
        if (!isset($porPersonaAplicada[$autor])) {
            $porPersonaAplicada[$autor] = 0;
        }
        $porPersonaAplicada[$autor]++;
    }
    $connection->commit();
} catch (Throwable $e) {
    if ($connection->inTransaction()) {
        $connection->rollBack();
    }
    error_log('[ajustes_v2 finalizar] ' . $e->getMessage());
    aj_error('no_se_pudo_cerrar', 500);
}

// Nombres de quienes capturaron, para el mensaje de cierre.
$personas = [];
if (count($porPersonaAplicada) > 0) {
    $ids = array_keys($porPersonaAplicada);
    $marcas = implode(',', array_fill(0, count($ids), '?'));
    $st = $connection->prepare("SELECT ID_ADMIN, NOMBRE_ADMIN FROM tb_admin WHERE ID_ADMIN IN ($marcas)");
    $st->execute($ids);
    foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $a) {
        $personas[] = [
            'id' => (int) $a['ID_ADMIN'],
            'nombre' => (string) $a['NOMBRE_ADMIN'],
            'materiales' => $porPersonaAplicada[(int) $a['ID_ADMIN']],
        ];
    }
}

aj_responder([
    'ok' => true,
    'cerrado' => true,
    'materiales' => $aplicadas,
    'dif_piezas' => aj_numero($difPiezas),
    'dif_valor' => aj_numero($difValor),
    'personas' => $personas,
]);
