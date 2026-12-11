<?php
declare(strict_types=1);

/**
 * Reutiliza la conexion PDO y la sesion que SIAM ya tiene abiertas.
 * La carpeta "herramientas" debe estar dentro de SIAM.
 */

/**
 * Ruta de la carpeta SIAM calculada con la URL de la peticion
 * (/SIAM/herramientas/php/api.php -> /SIAM). Funciona aunque "herramientas"
 * sea un acceso directo o junction, donde __DIR__ apunta al destino real.
 */
$raizWeb = static function (): string {
    $script = str_replace('\\', '/', (string) ($_SERVER['SCRIPT_NAME'] ?? ''));
    $partes = array_values(array_filter(explode('/', trim($script, '/')), static fn (string $parte): bool => $parte !== ''));
    $recorte = array_slice($partes, 0, max(0, count($partes) - 3));

    return implode('/', $recorte);
};

$documentRoot = rtrim((string) ($_SERVER['DOCUMENT_ROOT'] ?? ''), '/\\');
$raizUrl = $raizWeb();

$candidatos = [
    $documentRoot . '/php/query_general/conexion.php',
    dirname(__DIR__, 2) . '/php/query_general/conexion.php',
    dirname(__DIR__) . '/../php/query_general/conexion.php',
    $documentRoot . ($raizUrl !== '' ? '/' . $raizUrl : '') . '/php/query_general/conexion.php',
];

$rutaConexionSiam = null;

foreach ($candidatos as $candidato) {
    if ($candidato !== '' && is_file($candidato)) {
        $rutaConexionSiam = $candidato;
        break;
    }
}

if ($rutaConexionSiam === null) {
    http_response_code(500);
    exit('No se encontro php/query_general/conexion.php. Copia la carpeta "herramientas" dentro de SIAM.');
}

require_once $rutaConexionSiam;

if (!isset($connection) || !($connection instanceof PDO)) {
    http_response_code(500);
    exit('La conexion de SIAM no esta disponible.');
}

$connection->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$connection->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

date_default_timezone_set('America/Mexico_City');

/* Modulo de reportes de mantenimiento (visualizacion_reportes.html).
   Si la tabla tb_maquina no existe, la sincronizacion se ignora sola. */
const SINCRONIZAR_REPORTES = true;

final class ApiError extends RuntimeException
{
    public function __construct(string $mensaje, public int $estadoHttp = 400)
    {
        parent::__construct($mensaje);
    }
}

function db(): PDO
{
    global $connection;
    return $connection;
}

function ahora(): string
{
    return date('Y-m-d H:i:s');
}

function registrar_movimiento(
    PDO $pdo,
    int $idHerramienta,
    string $tipo,
    ?int $idUsuario,
    ?string $estadoResultante,
    ?string $fechaLimite,
    ?string $observaciones,
    array $sesion,
    ?string $fecha = null,
    ?string $semaforo = null
): void {
    $st = $pdo->prepare(
        'INSERT INTO tb_herr_movimiento
            (ID_HERRAMIENTA, ID_USUARIO, TIPO, ESTADO_RESULTANTE, SEMAFORO, FECHA, FECHA_LIMITE, OBSERVACIONES, ID_ADMIN, USUARIO_ADMIN)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );

    $st->execute([
        $idHerramienta,
        $idUsuario,
        $tipo,
        $estadoResultante,
        $semaforo,
        $fecha ?? ahora(),
        $fechaLimite,
        $observaciones !== null && $observaciones !== '' ? mb_substr($observaciones, 0, 255) : null,
        $sesion['id'] ?: null,
        $sesion['usuario'] ?: null,
    ]);
}

/* ---------------------------------------------------------------------
 * Reglas compartidas
 * ------------------------------------------------------------------- */

const SEMAFOROS = ['VERDE', 'AMARILLO', 'ROJO'];

function semaforo_valido(mixed $valor, string $actual = 'VERDE'): string
{
    $valor = strtoupper(trim((string) $valor));

    return in_array($valor, SEMAFOROS, true) ? $valor : $actual;
}

function nota_requerida(array $datos, string $accion): string
{
    $nota = trim((string) ($datos['observaciones'] ?? ''));

    if (mb_strlen($nota) < 5) {
        throw new ApiError("Escribe una nota de al menos 5 caracteres para registrar {$accion}.");
    }

    if (mb_strlen($nota) > 255) {
        throw new ApiError('La nota no debe exceder 255 caracteres.');
    }

    return $nota;
}

function generar_codigo_qr(string $codigo): string
{
    return strtoupper($codigo) . '-' . strtoupper(bin2hex(random_bytes(3)));
}

/* ---------------------------------------------------------------------
 * Sincronizacion con el modulo de reportes
 *
 * Un alta o un cambio de periodicidad en el pañol tiene que reflejarse en
 * visualizacion_reportes.html: una fila en tb_maquina (catalogo del equipo)
 * y su calendario en tb_reporte_mantenimiento (una fila por semana que toca
 * mantenimiento). La baja del pañol corta las semanas que faltaban.
 * ------------------------------------------------------------------- */

/* Puesto del personal que atiende los mantenimientos de herramientas. */
const PUESTO_CALENDARIO = 'Herramental';
/* ID_MANTENIMIENTO del formato HERRAMIENTAS en tb_mantenimiento. */
const ID_MANTENIMIENTO_HERRAMIENTAS = 22;

function reportes_disponibles(PDO $pdo): bool
{
    static $disponible = null;

    if ($disponible !== null) {
        return $disponible;
    }

    try {
        $pdo->query('SELECT 1 FROM tb_maquina LIMIT 1');
        $disponible = true;
    } catch (Throwable) {
        $disponible = false;
    }

    return $disponible;
}

function id_mantenimiento_herramientas(PDO $pdo): ?int
{
    static $id = null;

    if ($id !== null) {
        return $id > 0 ? $id : null;
    }

    try {
        $st = $pdo->prepare(
            "SELECT ID_MANTENIMIENTO FROM tb_mantenimiento
              WHERE NOMBRE_TABLA LIKE '%HERRAMIENTA%'
              ORDER BY ID_MANTENIMIENTO LIMIT 1"
        );
        $st->execute();
        $existente = $st->fetchColumn();

        if ($existente) {
            $id = (int) $existente;
            return $id;
        }

        $pdo->prepare(
            "INSERT INTO tb_mantenimiento
                (NOMBRE_TABLA, RESPONSABLE, CODIGO_TABLA, ID_NOMBRES_FORMATOS, ID_POSICION_INFO)
             VALUES (?, ?, ?, 1, 1)"
        )->execute(['MANTTO PREVENTIVO HERRAMIENTAS', 'Mantenimiento', 'FO-M-02']);

        $id = (int) $pdo->lastInsertId();
        return $id > 0 ? $id : null;
    } catch (Throwable $e) {
        error_log('[SIAM Herramientas reportes] ' . $e->getMessage());
        $id = 0;
        return null;
    }
}

/**
 * Semana del año con el mismo criterio que usa
 * js/visualizacion_reportes.js (getWeekNumber): 1 de enero abre la semana 1.
 */
function semana_actual_siam(?DateTimeInterface $fecha = null): int
{
    $fecha = $fecha ?? new DateTimeImmutable('now');
    $inicio = new DateTimeImmutable($fecha->format('Y') . '-01-01');
    $dias = (int) $inicio->diff($fecha->setTime(0, 0))->days;

    return (int) ceil(($dias + (int) $inicio->format('w') + 1) / 7);
}

/** Crea las 52 semanas del periodo si el modulo de reportes aun no las tiene. */
function asentar_semanas_periodo(PDO $pdo, int $periodo): void
{
    $st = $pdo->prepare('SELECT SEMANA FROM tb_semana_mantenimiento WHERE PERIODO = ?');
    $st->execute([$periodo]);
    $existentes = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));

    if (count($existentes) >= 52) {
        return;
    }

    $ins = $pdo->prepare('INSERT INTO tb_semana_mantenimiento (SEMANA, PERIODO) VALUES (?, ?)');

    for ($semana = 1; $semana <= 52; $semana++) {
        if (!in_array($semana, $existentes, true)) {
            $ins->execute([$semana, $periodo]);
        }
    }
}

/** @return int[] ID_SEMANA del periodo ordenados de la semana 1 a la 52 */
function ids_semana_periodo(PDO $pdo, int $periodo): array
{
    $st = $pdo->prepare('SELECT ID_SEMANA FROM tb_semana_mantenimiento WHERE PERIODO = ? ORDER BY SEMANA');
    $st->execute([$periodo]);

    return array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
}

/** Personal que atiende los mantenimientos; si no hay, se usa quien registra. */
function usuarios_calendario(PDO $pdo, ?int $respaldo): array
{
    $st = $pdo->prepare('SELECT ID_USUARIO FROM tb_usuario WHERE ACTIVO = 1 AND PUESTO = ? ORDER BY ID_USUARIO');
    $st->execute([PUESTO_CALENDARIO]);
    $usuarios = array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));

    if ($usuarios === [] && $respaldo) {
        $usuarios = [$respaldo];
    }

    return $usuarios;
}

/** Cuenta las semanas que faltan por atender desde hoy (periodo actual y futuros). */
function programacion_pendiente(PDO $pdo, int $idMaquina): int
{
    $periodo = (int) date('Y');
    $semana = semana_actual_siam();

    $st = $pdo->prepare(
        'SELECT COUNT(*)
           FROM tb_reporte_mantenimiento r
           INNER JOIN tb_semana_mantenimiento s ON s.ID_SEMANA = r.ID_SEMANA
          WHERE r.ID_MAQUINA = ?
            AND r.REPROGRAMADO = 0
            AND (s.PERIODO > ? OR (s.PERIODO = ? AND s.SEMANA >= ?))'
    );
    $st->execute([$idMaquina, $periodo, $periodo, $semana]);

    return (int) $st->fetchColumn();
}

/**
 * Semanas (indice 0 = semana 1) que le toca mantener a una herramienta en el
 * año en curso. Si hubo mantenimiento el año pasado se continua el ciclo desde
 * esa semana; si es equipo nuevo, la primera es la semana actual. Nunca se
 * programan semanas ya pasadas.
 *
 * @return int[]
 */
function posiciones_calendario(int $semanaHoy, int $periodicidad, ?int $ultimaAnterior, int $totalSemanas): array
{
    $periodicidad = max(1, $periodicidad);
    $desde = max(0, $semanaHoy - 1);
    $posicion = $desde;

    if ($ultimaAnterior !== null && $ultimaAnterior > 0) {
        $siguiente = (($ultimaAnterior + $periodicidad - 1) % 52) + 1;
        $posicion = $siguiente - 1;

        while ($posicion < $desde) {
            $posicion += $periodicidad;
        }
    }

    if ($posicion >= $totalSemanas) {
        $posicion = $desde;
    }

    $posiciones = [];

    for (; $posicion < $totalSemanas; $posicion += $periodicidad) {
        $posiciones[] = $posicion;
    }

    return $posiciones;
}

/**
 * Crea el calendario del año en curso con la misma cadencia que usa SIAM.
 * No toca las semanas que ya tienen reporte pendiente.
 */
function programar_calendario_herramienta(PDO $pdo, int $idMaquina, int $periodicidad, ?int $respaldo): void
{
    if (programacion_pendiente($pdo, $idMaquina) > 0) {
        return;
    }

    $periodo = (int) date('Y');

    asentar_semanas_periodo($pdo, $periodo);

    $semanas = ids_semana_periodo($pdo, $periodo);
    $usuarios = usuarios_calendario($pdo, $respaldo);

    if ($semanas === [] || $usuarios === []) {
        return;
    }

    $ocupadas = $pdo->prepare(
        'SELECT r.ID_SEMANA
           FROM tb_reporte_mantenimiento r
           INNER JOIN tb_semana_mantenimiento s ON s.ID_SEMANA = r.ID_SEMANA
          WHERE r.ID_MAQUINA = ? AND s.PERIODO = ? AND r.REPROGRAMADO = 0'
    );
    $ocupadas->execute([$idMaquina, $periodo]);
    $yaProgramadas = array_flip(array_map('intval', $ocupadas->fetchAll(PDO::FETCH_COLUMN)));

    $anterior = $pdo->prepare(
        'SELECT s.SEMANA
           FROM tb_reporte_mantenimiento r
           INNER JOIN tb_semana_mantenimiento s ON s.ID_SEMANA = r.ID_SEMANA
          WHERE r.ID_MAQUINA = ? AND s.PERIODO = ? AND r.REPROGRAMADO = 0
          ORDER BY s.SEMANA DESC LIMIT 1'
    );
    $anterior->execute([$idMaquina, $periodo - 1]);
    $ultima = $anterior->fetchColumn();

    $posiciones = posiciones_calendario(
        semana_actual_siam(),
        $periodicidad,
        $ultima === false || $ultima === null ? null : (int) $ultima,
        count($semanas)
    );

    $ins = $pdo->prepare(
        'INSERT INTO tb_reporte_mantenimiento (ID_USUARIO, ID_SEMANA, ID_MAQUINA, REALIZADO) VALUES (?, ?, ?, 0)'
    );

    $turno = 0;
    $total = count($usuarios);

    foreach ($posiciones as $posicion) {
        $idSemana = $semanas[$posicion];

        if (!isset($yaProgramadas[$idSemana])) {
            $ins->execute([$usuarios[$turno % $total], $idSemana, $idMaquina]);
        }

        $turno++;
    }
}

/** Da de baja el calendario: ya no se programan mantenimientos a futuro. */
function suspender_calendario_herramienta(PDO $pdo, int $idMaquina): void
{
    $periodo = (int) date('Y');
    $semana = semana_actual_siam();

    $st = $pdo->prepare(
        'UPDATE tb_reporte_mantenimiento r
           INNER JOIN tb_semana_mantenimiento s ON s.ID_SEMANA = r.ID_SEMANA
            SET r.REPROGRAMADO = 1
          WHERE r.ID_MAQUINA = ?
            AND r.REPROGRAMADO = 0
            AND (s.PERIODO > ? OR (s.PERIODO = ? AND s.SEMANA >= ?))'
    );
    $st->execute([$idMaquina, $periodo, $periodo, $semana]);
}

/**
 * Mantiene la herramienta reflejada en el modulo de reportes de mantenimiento
 * para que aparezca en visualizacion_reportes.html con su periodicidad y su
 * calendario de mantenimientos.
 */
function sincronizar_reporte_herramienta(
    array $herramienta,
    bool $activa = true,
    ?int $idUsuarioRespaldo = null,
    bool $reprogramar = false
): void {
    if (!SINCRONIZAR_REPORTES) {
        return;
    }

    try {
        $pdo = db();

        if (!reportes_disponibles($pdo)) {
            return;
        }

        $idMantenimiento = id_mantenimiento_herramientas($pdo);

        if ($idMantenimiento === null) {
            return;
        }

        $codigo = mb_substr((string) $herramienta['CODIGO'], 0, 100);
        $nombre = mb_substr((string) $herramienta['NOMBRE'], 0, 400);
        $periodicidad = (int) ($herramienta['PERIODICIDAD_SEMANAS'] ?? 0);
        $periodicidad = $periodicidad > 0 ? $periodicidad : 8;

        $st = $pdo->prepare('SELECT ID_MAQUINA, PERIODICIDAD_SEM FROM tb_maquina WHERE CODIGO = ? AND ID_MANTENIMIENTO = ? LIMIT 1');
        $st->execute([$codigo, $idMantenimiento]);
        $fila = $st->fetch(PDO::FETCH_ASSOC);

        $idMaquina = $fila === false ? null : (int) $fila['ID_MAQUINA'];
        $periodicidadAnterior = $fila === false ? null : (int) $fila['PERIODICIDAD_SEM'];

        if ($idMaquina === null) {
            $pdo->prepare(
                'INSERT INTO tb_maquina
                    (ID_MANTENIMIENTO, ACTIVIDAD, NOMBRE_EQUIPO, CODIGO, PERIODICIDAD_SEM, ID_PROYECTOS, MAQUINA_ACTIVA)
                 VALUES (?, ?, ?, ?, ?, 1, ?)'
            )->execute([$idMantenimiento, 'MANTENIMIENTO DE HERRAMIENTA', $nombre, $codigo, $periodicidad, $activa ? 1 : 0]);

            $idMaquina = (int) $pdo->lastInsertId();

            if ($activa) {
                programar_calendario_herramienta($pdo, $idMaquina, $periodicidad, $idUsuarioRespaldo);
            }

            return;
        }

        $pdo->prepare('UPDATE tb_maquina SET NOMBRE_EQUIPO = ?, PERIODICIDAD_SEM = ?, MAQUINA_ACTIVA = ? WHERE ID_MAQUINA = ?')
            ->execute([$nombre, $periodicidad, $activa ? 1 : 0, $idMaquina]);

        $reprogramar = $reprogramar || $periodicidadAnterior !== $periodicidad;

        if (!$activa) {
            suspender_calendario_herramienta($pdo, $idMaquina);
            return;
        }

        if ($reprogramar) {
            suspender_calendario_herramienta($pdo, $idMaquina);
            programar_calendario_herramienta($pdo, $idMaquina, $periodicidad, $idUsuarioRespaldo);
            return;
        }

        if (programacion_pendiente($pdo, $idMaquina) === 0) {
            programar_calendario_herramienta($pdo, $idMaquina, $periodicidad, $idUsuarioRespaldo);
        }
    } catch (Throwable $e) {
        error_log('[SIAM Herramientas reportes] ' . $e->getMessage());
    }
}
