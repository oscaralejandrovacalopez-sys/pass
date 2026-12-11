<?php
declare(strict_types=1);

/**
 * Tablero publico de solo lectura.
 * No requiere sesion de SIAM: solo expone que herramienta esta ocupada,
 * quien la tiene, su area y la ubicacion. No permite ninguna escritura.
 *
 * Si en algun momento se quiere cerrar, cambia TABLERO_PUBLICO a false.
 */

require_once __DIR__ . '/conexion.php';

const TABLERO_PUBLICO = true;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

function responderTablero(array $cuerpo, int $estado = 200): never
{
    http_response_code($estado);
    echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (!TABLERO_PUBLICO) {
    responderTablero(['ok' => false, 'error' => 'La vista publica esta deshabilitada.'], 403);
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    responderTablero(['ok' => false, 'error' => 'Metodo no permitido.'], 405);
}

try {
    $pdo = db();
    $momento = ahora();

    $st = $pdo->prepare(
        "SELECT h.ID_HERRAMIENTA, h.CODIGO, h.NOMBRE, h.UBICACION, h.UBICACION_ESTANTE,
                h.FECHA_PRESTAMO, h.FECHA_LIMITE,
                h.SEMAFORO, h.PERIODICIDAD_SEMANAS,
                c.NOMBRE AS CATEGORIA,
                u.NOMBRE_USUARIO AS USUARIO, u.N_NOMINA AS NOMINA, u.DEPARTAMENTO, u.PUESTO,
                (SELECT m.OBSERVACIONES
                   FROM tb_herr_movimiento m
                  WHERE m.ID_HERRAMIENTA = h.ID_HERRAMIENTA AND m.TIPO = 'PRESTAMO'
                  ORDER BY m.FECHA DESC, m.ID_MOVIMIENTO DESC
                  LIMIT 1) AS REFERENCIA,
                CASE WHEN h.FECHA_LIMITE IS NOT NULL AND h.FECHA_LIMITE < ? THEN 1 ELSE 0 END AS VENCIDO
         FROM tb_herr_herramienta h
         LEFT JOIN tb_herr_categoria c ON c.ID_CATEGORIA = h.ID_CATEGORIA
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = h.ID_USUARIO_ACTUAL
         WHERE h.ESTADO = 'PRESTADA'
         ORDER BY CASE WHEN h.FECHA_LIMITE IS NULL THEN 1 ELSE 0 END, h.FECHA_LIMITE ASC"
    );
    $st->execute([$momento]);
    $items = $st->fetchAll();

    foreach ($items as &$item) {
        $item['ID_HERRAMIENTA'] = (int) $item['ID_HERRAMIENTA'];
        $item['NOMINA'] = isset($item['NOMINA']) ? (int) $item['NOMINA'] : null;
        $item['VENCIDO'] = (int) $item['VENCIDO'];
    }
    unset($item);

    $conteo = ['DISPONIBLE' => 0, 'MANTENIMIENTO' => 0];

    $stc = $pdo->query(
        "SELECT ESTADO, COUNT(*) AS TOTAL
           FROM tb_herr_herramienta
          WHERE ESTADO IN ('DISPONIBLE', 'MANTENIMIENTO')
          GROUP BY ESTADO"
    );

    foreach ($stc->fetchAll() as $fila) {
        $conteo[$fila['ESTADO']] = (int) $fila['TOTAL'];
    }

    $stl = $pdo->prepare(
        "SELECT h.CODIGO, h.NOMBRE, h.UBICACION, h.UBICACION_ESTANTE, h.SEMAFORO, h.PERIODICIDAD_SEMANAS,
                c.NOMBRE AS CATEGORIA
           FROM tb_herr_herramienta h
           LEFT JOIN tb_herr_categoria c ON c.ID_CATEGORIA = h.ID_CATEGORIA
          WHERE h.ESTADO = ?
          ORDER BY h.NOMBRE ASC
          LIMIT 150"
    );

    $listas = [];

    foreach (['DISPONIBLE', 'MANTENIMIENTO'] as $estado) {
        $stl->execute([$estado]);
        $listas[$estado] = $stl->fetchAll();
    }

    $vencidas = 0;

    foreach ($items as $item) {
        $vencidas += $item['VENCIDO'];
    }

    responderTablero([
        'ok' => true,
        'actualizado' => date('H:i:s'),
        'resumen' => [
            'ocupadas' => count($items),
            'vencidas' => $vencidas,
            'disponibles' => $conteo['DISPONIBLE'],
            'mantenimiento' => $conteo['MANTENIMIENTO'],
        ],
        'items' => $items,
        'disponibles' => $listas['DISPONIBLE'],
        'mantenimiento' => $listas['MANTENIMIENTO'],
    ]);
} catch (Throwable $e) {
    error_log('[SIAM Herramientas tablero] ' . $e->getMessage());
    responderTablero(['ok' => false, 'error' => 'No se pudo cargar el tablero.'], 500);
}
