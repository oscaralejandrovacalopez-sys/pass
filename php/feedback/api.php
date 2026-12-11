<?php
/**
 * Buzón de feedback del SIAM
 * ------------------------------------------------------------------
 * API única del componente js/feedback.js (botón flotante de la barra).
 *   GET  ?accion=listar[&alcance=mios|todos][&desde=YYYY-MM-DD HH:MM:SS]
 *   POST {"accion":"crear","mensaje":"...","tipo":"mejora","pagina":"..."}
 *   POST {"accion":"responder","id_padre":12,"mensaje":"..."}
 *   POST {"accion":"estado","id":12,"estado":"cerrado"}
 *
 * Reglas:
 *   - Operador (nivel 3) solo ve y responde SUS hilos.
 *   - Solo quien tenga la capacidad `buzon_admin` (lista en
 *     php/query_general/permisos.php) ve todo, responde y cambia estado.
 *   - ORIGEN queda listo para el bot (usuario | bot).
 * Todo el SQL va preparado; nada de concatenar texto del cliente.
 */
declare(strict_types=1);

require_once __DIR__ . '/../query_general/permisos.php';

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/../query_general/conexion.php'; // session_start() + $connection

const TIPOS   = ['comentario', 'mejora', 'error', 'idea'];
const ESTADOS = ['nuevo', 'leido', 'respondido', 'cerrado'];
const MAX_MENSAJE = 1200;

// Compatibilidad: si el servidor no trae mbstring, no truena.
if (!function_exists('mb_strlen')) {
    function mb_strlen($texto) { return strlen((string) $texto); }
}
if (!function_exists('mb_substr')) {
    function mb_substr($texto, $inicio, $largo = null) { return $largo === null ? substr((string) $texto, $inicio) : substr((string) $texto, $inicio, $largo); }
}

function responder(int $codigo, array $cuerpo): void
{
    http_response_code($codigo);
    echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE);
    exit;
}

function cuerpoJson(): array
{
    $crudo = file_get_contents('php://input');
    if ($crudo === false || trim($crudo) === '') {
        return [];
    }
    $datos = json_decode($crudo, true);
    return is_array($datos) ? $datos : [];
}

function texto($valor, int $max): string
{
    if (!is_scalar($valor)) {
        return '';
    }
    $limpio = trim((string) $valor);
    return mb_substr($limpio, 0, $max);
}

if (!isset($_SESSION['user_id'])) {
    responder(401, ['ok' => false, 'error' => 'sin_sesion']);
}

$yo = (int) $_SESSION['user_id'];

$consulta = $connection->prepare(
    'SELECT NOMBRE_ADMIN, NIVEL_PRIVILEGIO, ALMACEN FROM tb_admin WHERE ID_ADMIN = :id LIMIT 1'
);
$consulta->execute([':id' => $yo]);
$perfil = $consulta->fetch(PDO::FETCH_ASSOC);

if (!$perfil) {
    responder(401, ['ok' => false, 'error' => 'usuario_invalido']);
}

$nivel    = (int) $perfil['NIVEL_PRIVILEGIO'];
/* El panel del buzón va por capacidad, no por nivel: solo quien esté en la
   lista de permisos.php puede leer todos los hilos, responder y cerrar. */
$esAdmin  = siam_puede($yo, 'buzon_admin');
$miNombre = (string) $perfil['NOMBRE_ADMIN'];

/* ---------------------------------------------------------------- listar */
function listar(PDO $bd, int $yo, bool $esAdmin, string $alcance, string $desde, string $miNombre, int $nivel): void
{
    $filas = [];

    $sqlRaices = 'SELECT f.ID_FEEDBACK, f.ID_PADRE, f.ID_ADMIN, f.ID_ALMACEN, f.TIPO, f.ESTADO,
                         f.MENSAJE, f.PAGINA, f.ORIGEN, DATE_FORMAT(f.FECHA, "%Y-%m-%d %H:%i:%s") AS FECHA,
                         a.NOMBRE_ADMIN, a.NIVEL_PRIVILEGIO
                    FROM tb_feedback f
               LEFT JOIN tb_admin a ON a.ID_ADMIN = f.ID_ADMIN
                   WHERE f.ID_PADRE IS NULL';
    $parametros = [':yo' => $yo];
    if (!$esAdmin || $alcance !== 'todos') {
        $sqlRaices .= ' AND f.ID_ADMIN = :yo';
    }
    $sqlRaices .= ' ORDER BY f.FECHA DESC, f.ID_FEEDBACK DESC LIMIT 200';

    $consulta = $bd->prepare($sqlRaices);
    $consulta->execute($esAdmin && $alcance === 'todos' ? [] : $parametros);
    foreach ($consulta->fetchAll(PDO::FETCH_ASSOC) as $fila) {
        $filas[] = $fila;
    }

    if ($filas) {
        $ids = array_map(static function ($fila) {
            return (int) $fila['ID_FEEDBACK'];
        }, $filas);
        $marcas = implode(',', array_fill(0, count($ids), '?'));
        $consulta = $bd->prepare(
            "SELECT f.ID_FEEDBACK, f.ID_PADRE, f.ID_ADMIN, f.ID_ALMACEN, f.TIPO, f.ESTADO,
                    f.MENSAJE, f.PAGINA, f.ORIGEN, DATE_FORMAT(f.FECHA, '%Y-%m-%d %H:%i:%s') AS FECHA,
                    a.NOMBRE_ADMIN, a.NIVEL_PRIVILEGIO
               FROM tb_feedback f
          LEFT JOIN tb_admin a ON a.ID_ADMIN = f.ID_ADMIN
              WHERE f.ID_PADRE IN ($marcas)
           ORDER BY f.FECHA ASC, f.ID_FEEDBACK ASC LIMIT 500"
        );
        $consulta->execute($ids);
        foreach ($consulta->fetchAll(PDO::FETCH_ASSOC) as $fila) {
            $filas[] = $fila;
        }
    }

    $anonimos = 0;
    foreach ($filas as &$fila) {
        $fila['ID_FEEDBACK'] = (int) $fila['ID_FEEDBACK'];
        $fila['ID_PADRE']    = $fila['ID_PADRE'] === null ? null : (int) $fila['ID_PADRE'];
        $fila['ID_ADMIN']    = (int) $fila['ID_ADMIN'];
        $fila['MIO']         = ($fila['ID_ADMIN'] === $yo);
        $fila['AUTOR']       = $fila['NOMBRE_ADMIN'] ?: 'Usuario';
        $fila['NIVEL_AUTOR'] = $fila['NIVEL_PRIVILEGIO'] === null ? 3 : (int) $fila['NIVEL_PRIVILEGIO'];
        $fila['ROL_AUTOR']   = [1 => 'ADMINISTRADOR', 2 => 'ENCARGADO', 3 => 'OPERADOR'][$fila['NIVEL_AUTOR']] ?? 'OPERADOR';
        if ($fila['ID_ADMIN'] !== $yo && $fila['FECHA'] > $desde) {
            $anonimos++;
        }
        unset($fila['NOMBRE_ADMIN'], $fila['NIVEL_PRIVILEGIO']);
    }
    unset($fila);

    $totales = ['nuevo' => 0, 'leido' => 0, 'respondido' => 0, 'cerrado' => 0];
    foreach ($filas as $fila) {
        if ($fila['ID_PADRE'] === null && isset($totales[$fila['ESTADO']])) {
            $totales[$fila['ESTADO']]++;
        }
    }

    // La hora se toma de MySQL, no de PHP: así `desde` y FECHA usan el mismo reloj.
    $ahoraBd = (string) $bd->query('SELECT NOW()')->fetchColumn();

    responder(200, [
        'ok'         => true,
        'nivel'      => $nivel,
        'es_admin'   => $esAdmin,
        'yo'         => ['id' => $yo, 'nombre' => $miNombre],
        'nuevos'     => $anonimos,
        'totales'    => $totales,
        'mensajes'   => $filas,
        'servertime' => $ahoraBd,
    ]);
}

/* ------------------------------------------------------------------ crear */
function crear(PDO $bd, int $yo, array $datos): void
{
    $mensaje = texto($datos['mensaje'] ?? '', MAX_MENSAJE);
    if (mb_strlen($mensaje) < 3) {
        responder(422, ['ok' => false, 'error' => 'mensaje_corto']);
    }
    $tipo = texto($datos['tipo'] ?? 'comentario', 20);
    if (!in_array($tipo, TIPOS, true)) {
        $tipo = 'comentario';
    }
    $pagina = texto($datos['pagina'] ?? '', 150);

    $consulta = $bd->prepare(
        'INSERT INTO tb_feedback (ID_PADRE, ID_ADMIN, ID_ALMACEN, TIPO, ESTADO, MENSAJE, PAGINA, ORIGEN)
         VALUES (NULL, :admin, :almacen, :tipo, "nuevo", :mensaje, :pagina, "usuario")'
    );
    $consulta->execute([
        ':admin'   => $yo,
        ':almacen' => isset($_SESSION['almacen']) && ctype_digit((string) $_SESSION['almacen']) ? (int) $_SESSION['almacen'] : null,
        ':tipo'    => $tipo,
        ':mensaje' => $mensaje,
        ':pagina'  => $pagina !== '' ? $pagina : null,
    ]);

    responder(200, ['ok' => true, 'id' => (int) $bd->lastInsertId()]);
}

/* -------------------------------------------------------------- responder */
function responderComentario(PDO $bd, int $yo, bool $esAdmin, array $datos): void
{
    $idPadre = (int) ($datos['id_padre'] ?? 0);
    $mensaje = texto($datos['mensaje'] ?? '', MAX_MENSAJE);
    if ($idPadre <= 0) {
        responder(422, ['ok' => false, 'error' => 'hilo_invalido']);
    }
    if (mb_strlen($mensaje) < 2) {
        responder(422, ['ok' => false, 'error' => 'mensaje_corto']);
    }

    $consulta = $bd->prepare(
        'SELECT ID_FEEDBACK, ID_PADRE, ID_ADMIN FROM tb_feedback WHERE ID_FEEDBACK = :id LIMIT 1'
    );
    $consulta->execute([':id' => $idPadre]);
    $padre = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$padre) {
        responder(404, ['ok' => false, 'error' => 'hilo_no_existe']);
    }
    $raiz = $padre['ID_PADRE'] === null ? (int) $padre['ID_FEEDBACK'] : (int) $padre['ID_PADRE'];

    if (!$esAdmin && (int) $padre['ID_ADMIN'] !== $yo) {
        responder(403, ['ok' => false, 'error' => 'sin_permiso']);
    }

    $consulta = $bd->prepare(
        'INSERT INTO tb_feedback (ID_PADRE, ID_ADMIN, ID_ALMACEN, TIPO, ESTADO, MENSAJE, PAGINA, ORIGEN)
         VALUES (:padre, :admin, :almacen, "comentario", "respondido", :mensaje, NULL, "usuario")'
    );
    $consulta->execute([
        ':padre'   => $raiz,
        ':admin'   => $yo,
        ':almacen' => isset($_SESSION['almacen']) && ctype_digit((string) $_SESSION['almacen']) ? (int) $_SESSION['almacen'] : null,
        ':mensaje' => $mensaje,
    ]);
    $nuevoId = (int) $bd->lastInsertId();

    $bd->prepare('UPDATE tb_feedback SET ESTADO = "respondido" WHERE ID_FEEDBACK = :id AND ESTADO <> "cerrado"')
       ->execute([':id' => $raiz]);

    responder(200, ['ok' => true, 'id' => $nuevoId]);
}

/* ----------------------------------------------------------------- estado */
function cambiarEstado(PDO $bd, bool $esAdmin, array $datos): void
{
    if (!$esAdmin) {
        responder(403, ['ok' => false, 'error' => 'sin_permiso']);
    }
    $id     = (int) ($datos['id'] ?? 0);
    $estado = texto($datos['estado'] ?? '', 20);
    if ($id <= 0 || !in_array($estado, ESTADOS, true)) {
        responder(422, ['ok' => false, 'error' => 'datos_invalidos']);
    }
    $consulta = $bd->prepare('UPDATE tb_feedback SET ESTADO = :estado WHERE ID_FEEDBACK = :id AND ID_PADRE IS NULL');
    $consulta->execute([':estado' => $estado, ':id' => $id]);
    responder(200, ['ok' => true, 'filas' => $consulta->rowCount()]);
}

/* ---------------------------------------------------------------- router */
$accion = texto($_GET['accion'] ?? '', 20);
$datos  = cuerpoJson();
if ($accion === '' && isset($datos['accion'])) {
    $accion = texto($datos['accion'], 20);
}

try {
    switch ($accion) {
        case 'listar':
            $alcance = texto($_GET['alcance'] ?? 'mios', 10);
            $desde   = texto($_GET['desde'] ?? '1970-01-01 00:00:00', 19);
            if ($alcance === 'todos' && !$esAdmin) {
                responder(403, ['ok' => false, 'error' => 'sin_permiso']);
            }
            listar($connection, $yo, $esAdmin, $alcance, $desde, $miNombre, $nivel);
            break;
        case 'crear':
            crear($connection, $yo, $datos);
            break;
        case 'responder':
            responderComentario($connection, $yo, $esAdmin, $datos);
            break;
        case 'estado':
            cambiarEstado($connection, $esAdmin, $datos);
            break;
        default:
            responder(400, ['ok' => false, 'error' => 'accion_desconocida']);
    }
} catch (PDOException $e) {
    error_log('[feedback] ' . $e->getMessage());
    responder(500, ['ok' => false, 'error' => 'error_bd']);
}
