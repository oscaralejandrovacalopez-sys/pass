<?php
/**
 * Utilidades comunes del módulo nuevo de ajustes de inventario (v2).
 *
 * Regla de este módulo: el navegador NUNCA manda SQL. Solo manda intención
 * (qué material, qué cantidad) y aquí se decide con la sesión del servidor.
 */
declare(strict_types=1);

require_once __DIR__ . '/../query_general/conexion.php'; // session_start + $connection

header('Content-Type: application/json; charset=UTF-8');

function aj_responder($datos, int $codigo = 200): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function aj_error(string $mensaje, int $codigo = 400): void
{
    aj_responder(["ok" => false, "error" => $mensaje], $codigo);
}

/** Cuerpo JSON de la petición (o array vacío). */
function aj_cuerpo(): array
{
    $crudo = file_get_contents('php://input');
    if ($crudo === false || trim($crudo) === '') {
        return [];
    }
    $datos = json_decode($crudo, true);
    return is_array($datos) ? $datos : [];
}

/**
 * Sesión vigente con los datos que usa esta pantalla.
 * Devuelve id, nombre, nivel y el almacén activo (uno solo).
 */
function aj_sesion(PDO $pdo): array
{
    if (!isset($_SESSION['user_id'])) {
        aj_error('sin_sesion', 401);
    }

    $id = (int) $_SESSION['user_id'];
    $st = $pdo->prepare(
        "SELECT ID_ADMIN, NOMBRE_ADMIN, USUARIO_ADMIN, NIVEL_PRIVILEGIO, ALMACEN
           FROM tb_admin WHERE ID_ADMIN = :id LIMIT 1"
    );
    $st->bindValue(':id', $id, PDO::PARAM_INT);
    $st->execute();
    $fila = $st->fetch(PDO::FETCH_ASSOC);
    if (!$fila) {
        aj_error('usuario_no_encontrado', 404);
    }

    $roles = [1 => 'ADMINISTRADOR', 2 => 'ENCARGADO', 3 => 'OPERADOR', 4 => 'CONSULTA'];
    $nivel = (int) $fila['NIVEL_PRIVILEGIO'];

    // El almacén activo vive en la sesión (lo cambia el selector del encabezado).
    $activo = isset($_SESSION['almacen']) ? trim((string) $_SESSION['almacen']) : '';
    $primero = explode(',', $activo)[0] ?? '';
    $idAlmacen = (int) trim($primero);

    return [
        'id'       => $id,
        'nombre'   => (string) $fila['NOMBRE_ADMIN'],
        'usuario'  => (string) $fila['USUARIO_ADMIN'],
        'nivel'    => $nivel,
        'rol'      => $roles[$nivel] ?? ('NIVEL ' . $nivel),
        'almacen_id' => $idAlmacen,
        'solo_lectura' => $nivel >= 4,
    ];
}

function aj_almacen(PDO $pdo, int $idAlmacen): array
{
    $st = $pdo->prepare("SELECT ID_ALMACEN, NOMBRE_ALMACEN FROM tb_almacen WHERE ID_ALMACEN = :id LIMIT 1");
    $st->bindValue(':id', $idAlmacen, PDO::PARAM_INT);
    $st->execute();
    $fila = $st->fetch(PDO::FETCH_ASSOC);
    if (!$fila) {
        aj_error('almacen_invalido', 400);
    }
    return ['id' => (int) $fila['ID_ALMACEN'], 'nombre' => (string) $fila['NOMBRE_ALMACEN']];
}

/**
 * ID_MES del día de hoy (mismo criterio que php/query_general/fecha.php:
 * se busca la fila de tb_mes del día y, si no existe, se crea).
 */
function aj_id_mes_hoy(PDO $pdo): array
{
    date_default_timezone_set('America/Mexico_City');
    $dia = (int) date('j');
    $mes = (int) date('n');
    $year = (int) date('Y');

    $st = $pdo->prepare("SELECT ID_MES FROM tb_mes WHERE DIA = :d AND MES = :m AND YEAR = :y ORDER BY ID_MES DESC LIMIT 1");
    $st->execute([':d' => $dia, ':m' => $mes, ':y' => $year]);
    $id = $st->fetchColumn();

    if ($id === false) {
        $ins = $pdo->prepare("INSERT INTO tb_mes (YEAR, MES, DIA, DIA_SEMANA) VALUES (:y, :m, :d, :ds)");
        $ins->execute([':y' => $year, ':m' => $mes, ':d' => $dia, ':ds' => (int) date('N')]);
        $id = $pdo->lastInsertId();
    }

    return ['id' => (int) $id, 'mes' => $mes, 'year' => $year, 'dia' => $dia];
}

/** Serializa un número para JSON sin notación científica rara. */
function aj_numero($valor): float
{
    return round((float) $valor, 3);
}

/** ¿La migración del blindaje (tabla de bitácora) ya está aplicada? */
function aj_tiene_log(PDO $pdo): bool
{
    static $tiene = null;
    if ($tiene !== null) {
        return $tiene;
    }
    try {
        $st = $pdo->query("SHOW TABLES LIKE 'tb_ajuste_log'");
        $tiene = (bool) $st->fetchColumn();
    } catch (Throwable $e) {
        $tiene = false;
    }
    return $tiene;
}

function aj_ip(): ?string
{
    return isset($_SERVER['REMOTE_ADDR']) ? substr((string) $_SERVER['REMOTE_ADDR'], 0, 45) : null;
}

/**
 * Escribe una línea en la bitácora del ajuste. Si la tabla todavía no existe
 * (migración 12 pendiente) no rompe la operación: solo se pierde el registro.
 */
function aj_log(
    PDO $pdo,
    ?int $idAjuste,
    int $idMaterial,
    int $idMes,
    int $idAlmacen,
    int $idAdmin,
    string $accion,
    ?float $valorAnterior = null,
    ?float $valorNuevo = null,
    string $comentario = ''
): void {
    if (!aj_tiene_log($pdo)) {
        return;
    }
    try {
        $st = $pdo->prepare(
            "INSERT INTO tb_ajuste_log
                (ID_AJUSTE_MOD, ID_MATERIAL, ID_MES, ID_ALMACEN, ID_ADMIN, ACCION,
                 VALOR_ANTERIOR, VALOR_NUEVO, COMENTARIO, IP)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $st->execute([
            $idAjuste, $idMaterial, $idMes, $idAlmacen, $idAdmin, $accion,
            $valorAnterior, $valorNuevo, substr($comentario, 0, 255), aj_ip(),
        ]);
    } catch (Throwable $e) {
        error_log('[ajustes_v2 log] ' . $e->getMessage());
    }
}

/**
 * Totales del conteo EN CURSO del almacén y mes: lo que contó cualquiera.
 * Ojo: es el mismo número para todos los que estén capturando ese almacén;
 * por eso dos personas pueden ayudarse sin duplicar filas.
 */
function aj_kpis(PDO $pdo, int $idAlmacen, int $idMes): array
{
    $st = $pdo->prepare(
        "SELECT COUNT(*) AS filas,
                COUNT(DISTINCT A.ID_ADMIN) AS personas,
                COALESCE(SUM(ROUND(A.MATERIAL_NUEVO - A.MATERIAL_ANTERIOR, 2)), 0) AS dif_piezas,
                COALESCE(SUM(ROUND(A.VALOR_ACTUAL - A.VALOR_ANTERIOR, 2)), 0) AS dif_valor,
                COALESCE(SUM(CASE WHEN ROUND(A.MATERIAL_NUEVO - M.STOCK_ACTUAL, 3) <> 0 THEN 1 ELSE 0 END), 0) AS con_diferencia,
                COALESCE(SUM(ROUND(A.MATERIAL_NUEVO * M.COSTO_UNITARIO, 2)), 0) AS valor_contado
           FROM tb_ajuste_mod A
           INNER JOIN tb_material M ON M.ID_MATERIAL = A.ID_MATERIAL
          WHERE A.ID_MES = :mes AND A.GUARDADO = 0 AND A.REVISADO = 1
            AND M.ID_ALMACEN = :al AND M.MATERIAL_ACTIVO = 1"
    );
    $st->execute([':mes' => $idMes, ':al' => $idAlmacen]);
    $fila = $st->fetch(PDO::FETCH_ASSOC) ?: [];

    $st = $pdo->prepare(
        "SELECT COUNT(*) AS n,
                COALESCE(SUM(ROUND(COSTO_UNITARIO * STOCK_ACTUAL, 2)), 0) AS valor
           FROM tb_material
          WHERE ID_ALMACEN = :al AND MATERIAL_ACTIVO = 1"
    );
    $st->execute([':al' => $idAlmacen]);
    $universo = $st->fetch(PDO::FETCH_ASSOC) ?: ['n' => 0, 'valor' => 0];

    $materiales = (int) $universo['n'];
    $contados = (int) ($fila['filas'] ?? 0);

    return [
        'materiales'     => $materiales,
        'contados'       => $contados,
        'pendientes'     => max(0, $materiales - $contados),
        'personas'       => (int) ($fila['personas'] ?? 0),
        'con_diferencia' => (int) ($fila['con_diferencia'] ?? 0),
        'dif_piezas'     => aj_numero($fila['dif_piezas'] ?? 0),
        'dif_valor'      => aj_numero($fila['dif_valor'] ?? 0),
        'valor_contado'  => aj_numero($fila['valor_contado'] ?? 0),
        'valor_sistema'  => aj_numero($universo['valor'] ?? 0),
        'porcentaje'     => $materiales > 0 ? aj_numero(($contados / $materiales) * 100) : 0,
    ];
}

/**
 * Quién ha tocado el conteo en los últimos minutos (para mostrar "también
 * está capturando…"). Si no hay bitácora, devuelve lista vacía.
 */
function aj_presencia(PDO $pdo, int $idAlmacen, int $idMes, int $minutos = 30): array
{
    if (!aj_tiene_log($pdo)) {
        return [];
    }
    try {
        $ventana = max(1, min(1440, (int) $minutos));
        $st = $pdo->prepare(
            "SELECT L.ID_ADMIN, A.NOMBRE_ADMIN,
                    MAX(L.FECHA) AS ultima,
                    COUNT(*) AS movimientos,
                    SUM(CASE WHEN L.ACCION IN ('captura', 'todo_cuadra', 'ajuste_manual') THEN 1 ELSE 0 END) AS capturas
               FROM tb_ajuste_log L
               INNER JOIN tb_admin A ON A.ID_ADMIN = L.ID_ADMIN
              WHERE L.ID_MES = :mes AND L.ID_ALMACEN = :al
                AND L.FECHA >= (NOW() - INTERVAL {$ventana} MINUTE)
                AND L.ACCION IN ('captura', 'todo_cuadra', 'ajuste_manual', 'cerrar', 'descartar')
              GROUP BY L.ID_ADMIN, A.NOMBRE_ADMIN
              ORDER BY ultima DESC"
        );
        $st->execute([':mes' => $idMes, ':al' => $idAlmacen]);
        $lista = [];
        foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $f) {
            $lista[] = [
                'id'          => (int) $f['ID_ADMIN'],
                'nombre'      => (string) $f['NOMBRE_ADMIN'],
                'ultima'      => (string) $f['ultima'],
                'movimientos' => (int) $f['movimientos'],
                'capturas'    => (int) $f['capturas'],
            ];
        }
        return $lista;
    } catch (Throwable $e) {
        return [];
    }
}
