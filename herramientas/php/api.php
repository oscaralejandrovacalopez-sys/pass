<?php
declare(strict_types=1);

require_once __DIR__ . '/sesion.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');

const ACCIONES_ESCRITURA = [
    'crear_herramienta', 'editar_herramienta', 'baja_herramienta', 'reactivar_baja',
    'crear_categoria', 'editar_categoria', 'baja_categoria', 'reactivar_categoria',
    'prestar', 'prestar_multiple', 'devolver', 'renovar', 'mantenimiento', 'reactivar_mantenimiento',
    'importar_empleado',
];

const ESTADOS_HERRAMIENTA = ['DISPONIBLE', 'PRESTADA', 'MANTENIMIENTO', 'BAJA'];
const TIPOS_MOVIMIENTO = ['ALTA', 'PRESTAMO', 'DEVOLUCION', 'MANTENIMIENTO', 'REACTIVACION', 'BAJA', 'EDICION'];

/* ---------------------------------------------------------------------
 * Credencial QR del personal (sistema de RH de IT).
 *
 * El QR de la credencial contiene una URL con el token, por ejemplo:
 *   https://passmex-rh.com/RH/index.php?controller=user&action=qr_login&token=b074c7f1...
 * El token se busca en bd_personal_pass.tokens_qr y de ahi se obtiene la
 * nomina con la que se cruza tb_usuario.
 *
 * La tabla puede estar en el mismo servidor de SIAM (por defecto) o en otro
 * servidor de base de datos: en ese caso llena QR_EMPLEADO_HOST/USER/PASS.
 *
 * Las columnas se detectan solas (token, nomina/no_empleado, nombre). Si la
 * tabla usa otros nombres, forzalos en las constantes QR_EMPLEADO_COL_*.
 * ------------------------------------------------------------------- */
const QR_EMPLEADO_BD     = 'bd_personal_pass';
const QR_EMPLEADO_TABLA  = 'tokens_qr';
const QR_EMPLEADO_HOST   = '';   // '' = misma conexion de SIAM
const QR_EMPLEADO_USER   = '';   // solo si QR_EMPLEADO_HOST no esta vacio
const QR_EMPLEADO_PASS   = '';

const QR_EMPLEADO_COL_TOKEN  = '';   // '' = detectar
const QR_EMPLEADO_COL_NOMINA = '';   // '' = detectar
const QR_EMPLEADO_COL_NOMBRE = '';   // '' = detectar

/* ---------------------------------------------------------------------
 * Entrada / salida
 * ------------------------------------------------------------------- */

function responder(array $cuerpo, int $estado = 200): never
{
    http_response_code($estado);
    echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function entrada(): array
{
    static $datos = null;

    if ($datos !== null) {
        return $datos;
    }

    $crudo = file_get_contents('php://input');

    if ($crudo === false || trim($crudo) === '') {
        return $datos = [];
    }

    $crudo = preg_replace('/^\xEF\xBB\xBF/', '', $crudo) ?? $crudo;
    $json = json_decode($crudo, true);

    if (!is_array($json)) {
        throw new ApiError('El cuerpo de la peticion no es JSON valido.');
    }

    return $datos = $json;
}

function texto_requerido(array $datos, string $campo, string $etiqueta, int $max = 120): string
{
    $valor = trim((string) ($datos[$campo] ?? ''));

    if ($valor === '') {
        throw new ApiError("El campo {$etiqueta} es obligatorio.");
    }

    if (mb_strlen($valor) > $max) {
        throw new ApiError("El campo {$etiqueta} no debe exceder {$max} caracteres.");
    }

    return $valor;
}

function texto_opcional(array $datos, string $campo, int $max = 255): ?string
{
    $valor = trim((string) ($datos[$campo] ?? ''));

    if ($valor === '') {
        return null;
    }

    if (mb_strlen($valor) > $max) {
        throw new ApiError("El campo {$campo} no debe exceder {$max} caracteres.");
    }

    return $valor;
}

/**
 * Almacen/nave de la herramienta. Acepta "ubicacion_almacen" y, por
 * compatibilidad con versiones anteriores, tambien "ubicacion".
 */
function ubicacion_almacen(array $datos): ?string
{
    $valor = $datos['ubicacion_almacen'] ?? $datos['ubicacion'] ?? null;

    if (!is_string($valor)) {
        return null;
    }

    $valor = trim($valor);

    if ($valor === '') {
        return null;
    }

    return mb_substr($valor, 0, 80);
}

function entero_opcional(array $datos, string $campo): ?int
{
    $valor = $datos[$campo] ?? null;

    if ($valor === null || $valor === '' || !is_numeric($valor)) {
        return null;
    }

    return (int) $valor;
}

function entero_requerido(array $datos, string $campo, string $etiqueta): int
{
    $valor = entero_opcional($datos, $campo);

    if ($valor === null || $valor <= 0) {
        throw new ApiError("El campo {$etiqueta} es obligatorio.");
    }

    return $valor;
}

function parametro_id(): int
{
    $id = (int) ($_GET['id'] ?? 0);

    if ($id <= 0) {
        throw new ApiError('Identificador no valido.');
    }

    return $id;
}

function fecha_valida(string $valor): bool
{
    $fecha = DateTime::createFromFormat('!Y-m-d', $valor);
    return $fecha !== false && $fecha->format('Y-m-d') === $valor;
}

function fecha_opcional(array $datos, string $campo, string $etiqueta): ?string
{
    $valor = trim((string) ($datos[$campo] ?? ''));

    if ($valor === '') {
        return null;
    }

    if (!fecha_valida($valor)) {
        throw new ApiError("La fecha de {$etiqueta} no es valida.");
    }

    return $valor;
}

function semanas_opcionales(array $datos, string $campo): ?int
{
    $valor = $datos[$campo] ?? null;

    if ($valor === null || $valor === '' || !is_numeric($valor)) {
        return null;
    }

    $semanas = (int) $valor;

    if ($semanas < 1 || $semanas > 520) {
        throw new ApiError('La periodicidad debe estar entre 1 y 520 semanas.');
    }

    return $semanas;
}

/** Periodicidad obligatoria: toda herramienta debe indicar cada cuantas semanas se mantiene. */
function semanas_requeridas(array $datos, string $campo = 'periodicidad_semanas'): int
{
    $semanas = semanas_opcionales($datos, $campo);

    if ($semanas === null) {
        throw new ApiError('Indica cada cuantas semanas se le da mantenimiento a la herramienta (obligatorio).', 400);
    }

    return $semanas;
}

function patron_like(string $texto): string
{
    return '%' . addcslashes($texto, '%_\\') . '%';
}

function booleano(mixed $valor): bool
{
    return filter_var($valor, FILTER_VALIDATE_BOOL);
}

/* ---------------------------------------------------------------------
 * Consultas
 * ------------------------------------------------------------------- */

function normalizar_herramienta(array $fila): array
{
    foreach (['ID_HERRAMIENTA', 'ID_CATEGORIA', 'ID_USUARIO_ACTUAL', 'PERIODICIDAD_SEMANAS'] as $campo) {
        $fila[$campo] = isset($fila[$campo]) ? (int) $fila[$campo] : null;
    }

    $fila['VENCIDO'] = (int) ($fila['VENCIDO'] ?? 0);

    return $fila;
}

function obtener_herramienta(int $id): ?array
{
    $st = db()->prepare(
        "SELECT h.*, c.NOMBRE AS CATEGORIA,
                u.NOMBRE_USUARIO AS USUARIO, u.N_NOMINA AS NOMINA, u.PUESTO, u.DEPARTAMENTO,
                CASE WHEN h.ESTADO = 'PRESTADA' AND h.FECHA_LIMITE IS NOT NULL
                          AND h.FECHA_LIMITE < ? THEN 1 ELSE 0 END AS VENCIDO
         FROM tb_herr_herramienta h
         LEFT JOIN tb_herr_categoria c ON c.ID_CATEGORIA = h.ID_CATEGORIA
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = h.ID_USUARIO_ACTUAL
         WHERE h.ID_HERRAMIENTA = ?"
    );
    $st->execute([ahora(), $id]);
    $fila = $st->fetch();

    return $fila ? normalizar_herramienta($fila) : null;
}

function herramienta_bloqueada(PDO $pdo, int $id): array
{
    $st = $pdo->prepare('SELECT * FROM tb_herr_herramienta WHERE ID_HERRAMIENTA = ? FOR UPDATE');
    $st->execute([$id]);
    $fila = $st->fetch();

    if (!$fila) {
        throw new ApiError('La herramienta no existe.', 404);
    }

    return $fila;
}

function calcular_fecha_limite(array $datos): string
{
    $maxDias = 60;
    $fechaLimite = trim((string) ($datos['fecha_limite'] ?? ''));

    if ($fechaLimite !== '') {
        if (!fecha_valida($fechaLimite)) {
            throw new ApiError('La fecha limite no es valida.');
        }

        $limite = new DateTime($fechaLimite . ' 23:59:59');
        $hoy = new DateTime('today');
        $maximo = (new DateTime('today'))->modify("+{$maxDias} days");

        if ($limite < $hoy) {
            throw new ApiError('La fecha limite no puede ser anterior a hoy.');
        }

        if ($limite > $maximo) {
            throw new ApiError("La fecha limite no puede superar {$maxDias} dias.");
        }

        return $limite->format('Y-m-d H:i:s');
    }

    $dias = entero_opcional($datos, 'dias') ?? 1;

    if ($dias < 1 || $dias > $maxDias) {
        throw new ApiError("El prestamo debe ser de entre 1 y {$maxDias} dias.");
    }

    return date('Y-m-d H:i:s', strtotime("+{$dias} days"));
}

/* ---------------------------------------------------------------------
 * Acciones de lectura
 * ------------------------------------------------------------------- */

function accion_sesion(array $sesion): array
{
    return [
        'id'          => $sesion['id'],
        'usuario'     => $sesion['usuario'],
        'nombre'      => $sesion['nombre'],
        'almacen'     => $sesion['almacen'],
        'privilegios' => $sesion['privilegios'],
        'es_admin'    => $sesion['es_admin'],
        'csrf'        => csrf_token(),
        'config'      => [
            'dias_por_defecto' => 1,
            'max_dias'         => 60,
            'nota_minima'      => 5,
            'semaforos'        => ['VERDE', 'AMARILLO', 'ROJO'],
            'baja_visible_dias' => 30,
        ],
    ];
}

function accion_resumen(): array
{
    $conteo = ['DISPONIBLE' => 0, 'PRESTADA' => 0, 'MANTENIMIENTO' => 0, 'BAJA' => 0];

    $st = db()->query(
        "SELECT ESTADO, COUNT(*) AS TOTAL FROM tb_herr_herramienta
         WHERE ESTADO <> 'BAJA' GROUP BY ESTADO"
    );

    foreach ($st->fetchAll() as $fila) {
        $conteo[$fila['ESTADO']] = (int) $fila['TOTAL'];
    }

    $st = db()->prepare(
        "SELECT COUNT(*) FROM tb_herr_herramienta
         WHERE ESTADO = 'PRESTADA' AND FECHA_LIMITE IS NOT NULL AND FECHA_LIMITE < ?"
    );
    $st->execute([ahora()]);
    $vencidos = (int) $st->fetchColumn();

    $bajas = (int) db()->query(
        "SELECT COUNT(*) FROM tb_herr_herramienta
          WHERE ESTADO = 'BAJA'
            AND (FECHA_BAJA IS NULL OR FECHA_BAJA > (NOW() - INTERVAL 30 DAY))"
    )->fetchColumn();

    $st = db()->prepare(
        "SELECT h.ID_HERRAMIENTA, h.CODIGO, h.NOMBRE, h.FECHA_PRESTAMO, h.FECHA_LIMITE,
                u.ID_USUARIO, u.N_NOMINA AS NOMINA, u.NOMBRE_USUARIO AS USUARIO, u.DEPARTAMENTO,
                CASE WHEN h.FECHA_LIMITE IS NOT NULL AND h.FECHA_LIMITE < ? THEN 1 ELSE 0 END AS VENCIDO
         FROM tb_herr_herramienta h
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = h.ID_USUARIO_ACTUAL
         WHERE h.ESTADO = 'PRESTADA'
         ORDER BY CASE WHEN h.FECHA_LIMITE IS NULL THEN 1 ELSE 0 END, h.FECHA_LIMITE ASC
         LIMIT 100"
    );
    $st->execute([ahora()]);
    $prestamos = array_map(static function (array $fila): array {
        $fila['ID_HERRAMIENTA'] = (int) $fila['ID_HERRAMIENTA'];
        $fila['ID_USUARIO'] = isset($fila['ID_USUARIO']) ? (int) $fila['ID_USUARIO'] : null;
        $fila['VENCIDO'] = (int) $fila['VENCIDO'];
        return $fila;
    }, $st->fetchAll());

    return [
        'total'         => $conteo['DISPONIBLE'] + $conteo['PRESTADA'] + $conteo['MANTENIMIENTO'],
        'disponibles'   => $conteo['DISPONIBLE'],
        'prestadas'     => $conteo['PRESTADA'],
        'mantenimiento' => $conteo['MANTENIMIENTO'],
        'bajas'         => $bajas,
        'vencidos'      => $vencidos,
        'prestamos'     => $prestamos,
    ];
}

function accion_herramientas(): array
{
    $where = [];
    $params = [ahora()];

    $estado = strtoupper(trim((string) ($_GET['estado'] ?? '')));

    if ($estado !== '' && in_array($estado, ESTADOS_HERRAMIENTA, true)) {
        $where[] = 'h.ESTADO = ?';
        $params[] = $estado;
    } elseif (($_GET['incluir_baja'] ?? '0') !== '1') {
        $where[] = "h.ESTADO <> 'BAJA'";
    }

    // Las herramientas dadas de baja desaparecen del inventario a los 30 dias.
    $where[] = "(h.ESTADO <> 'BAJA' OR h.FECHA_BAJA IS NULL OR h.FECHA_BAJA > (NOW() - INTERVAL 30 DAY))";

    $categoria = (int) ($_GET['categoria'] ?? 0);

    if ($categoria > 0) {
        $where[] = 'h.ID_CATEGORIA = ?';
        $params[] = $categoria;
    }

    if (($_GET['vencidos'] ?? '0') === '1') {
        $where[] = "h.ESTADO = 'PRESTADA' AND h.FECHA_LIMITE IS NOT NULL AND h.FECHA_LIMITE < ?";
        $params[] = ahora();
    }

    $busqueda = trim((string) ($_GET['q'] ?? ''));

    if ($busqueda !== '') {
        $like = patron_like($busqueda);
        $where[] = '(h.CODIGO LIKE ? OR h.NOMBRE LIKE ? OR h.NUM_SERIE LIKE ? OR h.MARCA LIKE ?
                     OR h.MODELO LIKE ? OR h.UBICACION LIKE ? OR h.UBICACION_ESTANTE LIKE ? OR u.NOMBRE_USUARIO LIKE ?
                     OR CAST(u.N_NOMINA AS CHAR) LIKE ? OR c.NOMBRE LIKE ?)';
        array_push($params, $like, $like, $like, $like, $like, $like, $like, $like, $like, $like);
    }

    $almacen = trim((string) ($_GET['almacen'] ?? ''));

    if ($almacen !== '') {
        $where[] = 'h.UBICACION = ?';
        $params[] = $almacen;
    }

    $condicion = $where ? implode(' AND ', $where) : '1=1';

    $st = db()->prepare(
        "SELECT h.*, c.NOMBRE AS CATEGORIA,
                u.NOMBRE_USUARIO AS USUARIO, u.N_NOMINA AS NOMINA, u.PUESTO, u.DEPARTAMENTO,
                CASE WHEN h.ESTADO = 'PRESTADA' AND h.FECHA_LIMITE IS NOT NULL
                          AND h.FECHA_LIMITE < ? THEN 1 ELSE 0 END AS VENCIDO
         FROM tb_herr_herramienta h
         LEFT JOIN tb_herr_categoria c ON c.ID_CATEGORIA = h.ID_CATEGORIA
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = h.ID_USUARIO_ACTUAL
         WHERE {$condicion}
         ORDER BY CASE h.ESTADO WHEN 'PRESTADA' THEN 0 WHEN 'DISPONIBLE' THEN 1
                                WHEN 'MANTENIMIENTO' THEN 2 ELSE 3 END,
                  h.NOMBRE ASC
         LIMIT 500"
    );
    $st->execute($params);
    $items = array_map('normalizar_herramienta', $st->fetchAll());

    $stc = db()->prepare(
        "SELECT COUNT(*) FROM tb_herr_herramienta h
         LEFT JOIN tb_herr_categoria c ON c.ID_CATEGORIA = h.ID_CATEGORIA
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = h.ID_USUARIO_ACTUAL
         WHERE {$condicion}"
    );
    $stc->execute(array_slice($params, 1));

    return ['items' => $items, 'total' => (int) $stc->fetchColumn()];
}

function accion_herramienta(): array
{
    $id = parametro_id();
    $herramienta = obtener_herramienta($id);

    if ($herramienta === null) {
        throw new ApiError('La herramienta no existe.', 404);
    }

    $st = db()->prepare(
        'SELECT m.*, u.NOMBRE_USUARIO AS USUARIO, u.N_NOMINA AS NOMINA
         FROM tb_herr_movimiento m
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = m.ID_USUARIO
         WHERE m.ID_HERRAMIENTA = ?
         ORDER BY m.FECHA DESC, m.ID_MOVIMIENTO DESC
         LIMIT 20'
    );
    $st->execute([$id]);
    $movimientos = $st->fetchAll();

    foreach ($movimientos as &$movimiento) {
        $movimiento['ID_MOVIMIENTO'] = (int) $movimiento['ID_MOVIMIENTO'];
        $movimiento['ID_USUARIO'] = isset($movimiento['ID_USUARIO']) ? (int) $movimiento['ID_USUARIO'] : null;
        $movimiento['ID_ADMIN'] = isset($movimiento['ID_ADMIN']) ? (int) $movimiento['ID_ADMIN'] : null;
    }
    unset($movimiento);

    return ['herramienta' => $herramienta, 'movimientos' => $movimientos];
}

function accion_historial(): array
{
    $where = [];
    $params = [];

    $desde = trim((string) ($_GET['desde'] ?? ''));
    $hasta = trim((string) ($_GET['hasta'] ?? ''));

    if ($desde !== '') {
        if (!fecha_valida($desde)) {
            throw new ApiError('La fecha inicial no es valida.');
        }
        $where[] = 'm.FECHA >= ?';
        $params[] = $desde . ' 00:00:00';
    }

    if ($hasta !== '') {
        if (!fecha_valida($hasta)) {
            throw new ApiError('La fecha final no es valida.');
        }
        $where[] = 'm.FECHA <= ?';
        $params[] = $hasta . ' 23:59:59';
    }

    $tipo = strtoupper(trim((string) ($_GET['tipo'] ?? '')));

    if ($tipo !== '' && in_array($tipo, TIPOS_MOVIMIENTO, true)) {
        $where[] = 'm.TIPO = ?';
        $params[] = $tipo;
    }

    $busqueda = trim((string) ($_GET['q'] ?? ''));

    if ($busqueda !== '') {
        $like = patron_like($busqueda);
        $where[] = '(h.CODIGO LIKE ? OR h.NOMBRE LIKE ? OR u.NOMBRE_USUARIO LIKE ?
                     OR CAST(u.N_NOMINA AS CHAR) LIKE ? OR m.OBSERVACIONES LIKE ? OR m.USUARIO_ADMIN LIKE ?)';
        array_push($params, $like, $like, $like, $like, $like, $like);
    }

    $idHerramienta = (int) ($_GET['id_herramienta'] ?? 0);

    if ($idHerramienta > 0) {
        $where[] = 'm.ID_HERRAMIENTA = ?';
        $params[] = $idHerramienta;
    }

    $condicion = $where ? implode(' AND ', $where) : '1=1';
    $pagina = max(1, (int) ($_GET['pagina'] ?? 1));
    $porPagina = max(5, min(5000, (int) ($_GET['por_pagina'] ?? 25)));
    $offset = ($pagina - 1) * $porPagina;

    $stc = db()->prepare(
        "SELECT COUNT(*)
         FROM tb_herr_movimiento m
         LEFT JOIN tb_herr_herramienta h ON h.ID_HERRAMIENTA = m.ID_HERRAMIENTA
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = m.ID_USUARIO
         WHERE {$condicion}"
    );
    $stc->execute($params);
    $total = (int) $stc->fetchColumn();

    $st = db()->prepare(
        "SELECT m.ID_MOVIMIENTO, m.ID_HERRAMIENTA, m.ID_USUARIO, m.TIPO, m.ESTADO_RESULTANTE, m.SEMAFORO,
                m.FECHA, m.FECHA_LIMITE, m.OBSERVACIONES, m.USUARIO_ADMIN,
                h.CODIGO, h.NOMBRE AS HERRAMIENTA, u.NOMBRE_USUARIO AS USUARIO, u.N_NOMINA AS NOMINA,
                (SELECT MIN(m2.FECHA)
                   FROM tb_herr_movimiento m2
                  WHERE m2.ID_HERRAMIENTA = m.ID_HERRAMIENTA
                    AND m2.FECHA > m.FECHA
                    AND m2.TIPO IN ('REACTIVACION', 'BAJA')) AS FIN_MANTENIMIENTO
         FROM tb_herr_movimiento m
         LEFT JOIN tb_herr_herramienta h ON h.ID_HERRAMIENTA = m.ID_HERRAMIENTA
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = m.ID_USUARIO
         WHERE {$condicion}
         ORDER BY m.FECHA DESC, m.ID_MOVIMIENTO DESC
         LIMIT ? OFFSET ?"
    );

    $indice = 1;
    foreach ($params as $parametro) {
        $st->bindValue($indice++, $parametro);
    }
    $st->bindValue($indice++, $porPagina, PDO::PARAM_INT);
    $st->bindValue($indice, $offset, PDO::PARAM_INT);
    $st->execute();

    $items = $st->fetchAll();

    foreach ($items as &$item) {
        $item['ID_MOVIMIENTO'] = (int) $item['ID_MOVIMIENTO'];
        $item['ID_HERRAMIENTA'] = (int) $item['ID_HERRAMIENTA'];
        $item['ID_USUARIO'] = isset($item['ID_USUARIO']) ? (int) $item['ID_USUARIO'] : null;

        $item['DURACION_MANTENIMIENTO_DIAS'] = null;

        if ($item['TIPO'] === 'MANTENIMIENTO' && !empty($item['FIN_MANTENIMIENTO'])) {
            $inicio = strtotime((string) $item['FECHA']);
            $fin = strtotime((string) $item['FIN_MANTENIMIENTO']);

            if ($inicio !== false && $fin !== false && $fin >= $inicio) {
                $item['DURACION_MANTENIMIENTO_DIAS'] = (int) ceil(($fin - $inicio) / 86400);
            }
        }
    }
    unset($item);

    return [
        'items'      => $items,
        'total'      => $total,
        'pagina'     => $pagina,
        'por_pagina' => $porPagina,
        'paginas'    => max(1, (int) ceil($total / $porPagina)),
    ];
}

function accion_categorias(): array
{
    $soloActivas = ($_GET['solo_activas'] ?? '0') === '1';
    $sql = "SELECT c.ID_CATEGORIA, c.NOMBRE, c.DESCRIPCION, c.ACTIVO,
                   (SELECT COUNT(*) FROM tb_herr_herramienta h
                     WHERE h.ID_CATEGORIA = c.ID_CATEGORIA AND h.ESTADO <> 'BAJA') AS HERRAMIENTAS
            FROM tb_herr_categoria c";

    if ($soloActivas) {
        $sql .= ' WHERE c.ACTIVO = 1';
    }

    $sql .= ' ORDER BY c.ACTIVO DESC, c.NOMBRE ASC';

    $filas = db()->query($sql)->fetchAll();

    foreach ($filas as &$fila) {
        $fila['ID_CATEGORIA'] = (int) $fila['ID_CATEGORIA'];
        $fila['ACTIVO'] = (int) $fila['ACTIVO'];
        $fila['HERRAMIENTAS'] = (int) $fila['HERRAMIENTAS'];
    }
    unset($fila);

    return $filas;
}

function accion_ubicaciones(): array
{
    $soloActivas = ($_GET['solo_activas'] ?? '0') === '1';

    $sql = 'SELECT ID_UBICACION, NOMBRE, ACTIVO FROM tb_herr_ubicacion';

    if ($soloActivas) {
        $sql .= ' WHERE ACTIVO = 1';
    }

    $sql .= ' ORDER BY NOMBRE ASC';

    $filas = db()->query($sql)->fetchAll();

    foreach ($filas as &$fila) {
        $fila['ID_UBICACION'] = (int) $fila['ID_UBICACION'];
        $fila['ACTIVO'] = (int) $fila['ACTIVO'];
    }
    unset($fila);

    return $filas;
}

/** Nombre legible de un estante de SIAM: "ESTANTE A-5 · NIVEL 2". */
function estante_nombre(int $nivel, string $letra, int $numero): string
{
    return sprintf('ESTANTE %s-%d · NIVEL %d', strtoupper(trim($letra)), $numero, $nivel);
}

/** Prefijo de 3 letras para los codigos sugeridos (categoria o nombre). */
function prefijo_codigo(string $texto): string
{
    $limpio = strtoupper(trim((string) preg_replace('/[^A-Za-z0-9]+/', '', iconv('UTF-8', 'ASCII//TRANSLIT', $texto) ?: $texto)));

    if ($limpio === '') {
        return 'HERR';
    }

    return substr($limpio, 0, 3);
}

/** Indica si una tabla de SIAM existe en la base actual (con cache por peticion). */
function tabla_siam_existe(string $tabla): bool
{
    static $cache = [];

    if (array_key_exists($tabla, $cache)) {
        return $cache[$tabla];
    }

    try {
        $st = db()->prepare(
            'SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? LIMIT 1'
        );
        $st->execute([$tabla]);
        $cache[$tabla] = (bool) $st->fetchColumn();
    } catch (Throwable $e) {
        $cache[$tabla] = false;
    }

    return $cache[$tabla];
}

function accion_estantes(): array
{
    $q = trim((string) ($_GET['q'] ?? ''));
    $limite = (int) ($_GET['limite'] ?? 40);
    $limite = max(1, min(100, $limite));

    if (!tabla_siam_existe('tb_ubicacion')) {
        return ['items' => [], 'disponible' => false];
    }

    $sql = 'SELECT ID_UBICACION, NIVEL_ESTANTE, LETRA_ESTANTE, NUMERO_ESTANTE
              FROM tb_ubicacion';
    $parametros = [];

    if ($q !== '') {
        $sql .= " WHERE CONCAT(LETRA_ESTANTE, '-', NUMERO_ESTANTE, ' ', NIVEL_ESTANTE) LIKE ?
                     OR CONCAT(LETRA_ESTANTE, NUMERO_ESTANTE) LIKE ?";
        $parametros[] = '%' . $q . '%';
        $parametros[] = '%' . $q . '%';
    }

    $sql .= ' ORDER BY LETRA_ESTANTE ASC, NUMERO_ESTANTE ASC, NIVEL_ESTANTE ASC LIMIT ' . $limite;

    $st = db()->prepare($sql);
    $st->execute($parametros);

    $items = [];

    foreach ($st->fetchAll() as $fila) {
        $items[] = [
            'ID_UBICACION' => (int) $fila['ID_UBICACION'],
            'NIVEL' => (int) $fila['NIVEL_ESTANTE'],
            'LETRA' => (string) $fila['LETRA_ESTANTE'],
            'NUMERO' => (int) $fila['NUMERO_ESTANTE'],
            'NOMBRE' => estante_nombre((int) $fila['NIVEL_ESTANTE'], (string) $fila['LETRA_ESTANTE'], (int) $fila['NUMERO_ESTANTE']),
        ];
    }

    return ['items' => $items, 'disponible' => true];
}

function accion_sugerir_codigo(): array
{
    $nombre = trim((string) ($_GET['nombre'] ?? ''));
    $categoria = trim((string) ($_GET['categoria'] ?? ''));

    $prefijo = prefijo_codigo($categoria !== '' ? $categoria : $nombre);

    $st = db()->prepare("SELECT CODIGO FROM tb_herr_herramienta WHERE CODIGO LIKE ?");
    $st->execute([$prefijo . '-%']);

    $mayor = 0;

    foreach ($st->fetchAll() as $fila) {
        if (preg_match('/^' . preg_quote($prefijo, '/') . '-(\d{1,6})$/', (string) $fila['CODIGO'], $coincidencia)) {
            $mayor = max($mayor, (int) $coincidencia[1]);
        }
    }

    return [
        'codigo' => sprintf('%s-%04d', $prefijo, $mayor + 1),
        'prefijo' => $prefijo,
    ];
}

function accion_herramienta_qr(): array
{
    $codigo = trim((string) ($_GET['codigo'] ?? ''));

    if ($codigo === '') {
        throw new ApiError('Escanea el QR de la herramienta o captura su codigo.', 400);
    }

    $st = db()->prepare(
        "SELECT h.ID_HERRAMIENTA, h.CODIGO, h.CODIGO_QR, h.NOMBRE, h.ESTADO, h.SEMAFORO,
                h.UBICACION, h.UBICACION_ESTANTE,
                h.FECHA_PRESTAMO, h.FECHA_LIMITE, h.ID_USUARIO_ACTUAL,
                u.NOMBRE_USUARIO AS USUARIO, u.N_NOMINA AS NOMINA_USUARIO
           FROM tb_herr_herramienta h
           LEFT JOIN tb_usuario u ON u.ID_USUARIO = h.ID_USUARIO_ACTUAL
          WHERE (h.CODIGO_QR = ? OR h.CODIGO = ?) AND h.ACTIVO = 1
          LIMIT 1"
    );
    $st->execute([$codigo, $codigo]);
    $herramienta = $st->fetch();

    if (!$herramienta) {
        throw new ApiError('No existe una herramienta con el codigo ' . $codigo . '.', 404);
    }

    $herramienta['ID_HERRAMIENTA'] = (int) $herramienta['ID_HERRAMIENTA'];
    $herramienta['ID_USUARIO_ACTUAL'] = $herramienta['ID_USUARIO_ACTUAL'] !== null ? (int) $herramienta['ID_USUARIO_ACTUAL'] : null;
    $herramienta['NOMINA_USUARIO'] = $herramienta['NOMINA_USUARIO'] !== null ? (int) $herramienta['NOMINA_USUARIO'] : null;

    return $herramienta;
}

/** Quita espacios y, si viene una URL (como la del QR), extrae el token. */
function qr_token_normalizar(string $texto): string
{
    $texto = trim($texto);

    if ($texto === '') {
        return '';
    }

    if (preg_match('/^https?:\/\//i', $texto) === 1) {
        $partes = parse_url($texto);
        parse_str((string) ($partes['query'] ?? ''), $consulta);

        foreach (['token', 't', 'tk', 'code', 'codigo', 'q', 'd'] as $clave) {
            if (!empty($consulta[$clave]) && is_string($consulta[$clave])) {
                return trim($consulta[$clave]);
            }
        }

        $ruta = trim((string) ($partes['path'] ?? ''), '/');

        if ($ruta !== '') {
            $segmentos = explode('/', $ruta);

            return trim((string) end($segmentos));
        }
    }

    return $texto;
}

/**
 * Candidatos de conexion para la base de RH.
 *   1. La conexion de SIAM (lo normal: todo vive en el mismo MySQL).
 *   2. Si SIAM apunta a otro puerto, el MySQL local de la misma maquina con
 *      las mismas credenciales (caso tipico de XAMPP: 3306).
 *   3. Lo que se configure en QR_EMPLEADO_HOST, si tiene valor.
 */
function qr_personal_candidatos(): array
{
    if (QR_EMPLEADO_HOST !== '') {
        return [[
            'etiqueta' => QR_EMPLEADO_HOST,
            'dsn' => 'mysql:host=' . QR_EMPLEADO_HOST . ';dbname=' . QR_EMPLEADO_BD . ';charset=utf8mb4',
            'usuario' => QR_EMPLEADO_USER,
            'clave' => QR_EMPLEADO_PASS,
        ]];
    }

    $lista = [['etiqueta' => 'conexion de SIAM', 'pdo' => db()]];

    if (defined('HOST') && defined('USER') && defined('PASSWORD')) {
        $hostSiam = (string) HOST;
        $puerto = str_contains($hostSiam, ':') ? substr($hostSiam, strrpos($hostSiam, ':') + 1) : '3306';

        if ($puerto !== '3306') {
            $lista[] = [
                'etiqueta' => 'localhost:3306 (misma maquina)',
                'dsn' => 'mysql:host=127.0.0.1:3306;dbname=' . QR_EMPLEADO_BD . ';charset=utf8mb4',
                'usuario' => (string) USER,
                'clave' => (string) PASSWORD,
            ];
        }
    }

    return $lista;
}

/**
 * Primera conexion que si vea la tabla de tokens. Devuelve pdo, etiqueta de la
 * conexion usada, usuario de MySQL y columnas de la tabla.
 */
function qr_personal_contexto(): array
{
    static $contexto = null;

    if ($contexto !== null) {
        return $contexto;
    }

    foreach (qr_personal_candidatos() as $candidato) {
        try {
            $pdo = $candidato['pdo'] ?? new PDO(
                $candidato['dsn'],
                $candidato['usuario'] ?? '',
                $candidato['clave'] ?? '',
                [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]
            );

            $st = $pdo->prepare(
                'SELECT COLUMN_NAME AS NOMBRE, DATA_TYPE AS TIPO
                   FROM information_schema.COLUMNS
                  WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
                  ORDER BY ORDINAL_POSITION'
            );
            $st->execute([QR_EMPLEADO_BD, QR_EMPLEADO_TABLA]);
            $columnas = $st->fetchAll();

            if ($columnas === []) {
                continue;
            }

            $usuario = '';

            try {
                $usuario = (string) $pdo->query('SELECT CURRENT_USER()')->fetchColumn();
            } catch (Throwable $e) {
                $usuario = '';
            }

            return $contexto = [
                'pdo' => $pdo,
                'conexion' => (string) $candidato['etiqueta'],
                'usuario' => $usuario,
                'columnas' => $columnas,
            ];
        } catch (Throwable $e) {
            error_log('[SIAM Herramientas credencial] ' . ($candidato['etiqueta'] ?? '') . ': ' . $e->getMessage());
        }
    }

    return $contexto = ['pdo' => null, 'conexion' => '', 'usuario' => '', 'columnas' => []];
}

/** Columnas de la tabla de tokens, en el orden real de la tabla. */
function qr_personal_columnas(): array
{
    return qr_personal_contexto()['columnas'];
}

/** Devuelve el nombre real de la primera columna que coincida con un candidato. */
function qr_personal_columna(array $nombres, array $candidatos): ?string
{
    $minusculas = array_map('strtolower', $nombres);

    foreach ($candidatos as $candidato) {
        $indice = array_search($candidato, $minusculas, true);

        if ($indice !== false) {
            return $nombres[$indice];
        }
    }

    foreach ($candidatos as $candidato) {
        foreach ($minusculas as $indice => $nombre) {
            if (str_contains($nombre, $candidato)) {
                return $nombres[$indice];
            }
        }
    }

    return null;
}

/** Mapa de columnas: token, nomina y nombre (detectado o forzado por constante). */
function qr_personal_mapa(): array
{
    $nombres = array_map(static fn (array $columna): string => (string) $columna['NOMBRE'], qr_personal_columnas());

    $token = QR_EMPLEADO_COL_TOKEN !== ''
        ? QR_EMPLEADO_COL_TOKEN
        : qr_personal_columna($nombres, ['token', 'tokens', 'codigo_qr', 'codigoqr', 'qr', 'hash', 'code', 'codigo']);

    $nomina = QR_EMPLEADO_COL_NOMINA !== ''
        ? QR_EMPLEADO_COL_NOMINA
        : qr_personal_columna($nombres, [
            'no_empleado', 'num_empleado', 'numero_empleado', 'n_nomina', 'no_nomina', 'num_nomina',
            'numero_nomina', 'nomina', 'id_empleado', 'empleado_id', 'num_trabajador', 'no_trabajador',
        ]);

    $nombre = QR_EMPLEADO_COL_NOMBRE !== ''
        ? QR_EMPLEADO_COL_NOMBRE
        : qr_personal_columna($nombres, ['nombre_completo', 'nombre', 'nombres', 'name']);

    return [
        'token' => $token,
        'nomina' => $nomina,
        'nombre' => $nombre,
        'paterno' => qr_personal_columna($nombres, ['apellido_paterno', 'paterno', 'primer_apellido']),
        'materno' => qr_personal_columna($nombres, ['apellido_materno', 'materno', 'segundo_apellido']),
        'activo' => qr_personal_columna($nombres, ['activo', 'vigente', 'estatus', 'status', 'habilitado']),
        'expira' => qr_personal_columna($nombres, ['fecha_expiracion', 'expiracion', 'expira_en', 'expira', 'vigencia', 'fecha_vigencia']),
    ];
}

/**
 * Estado de vigencia de la credencial segun las columnas detectadas.
 * Devuelve null si esta vigente, o un mensaje si no lo esta.
 */
function qr_personal_vigencia(array $fila, array $mapa): ?string
{
    $columnaActivo = $mapa['activo'] ?? null;

    if ($columnaActivo !== null && array_key_exists($columnaActivo, $fila)) {
        $valor = $fila[$columnaActivo];

        if (is_numeric($valor) && (int) $valor === 0) {
            return 'La credencial esta inactiva en el sistema de RH.';
        }

        if (is_string($valor) && in_array(strtolower(trim($valor)), ['0', 'inactivo', 'baja', 'no', 'false', 'vencido'], true)) {
            return 'La credencial esta inactiva en el sistema de RH.';
        }
    }

    $columnaExpira = $mapa['expira'] ?? null;

    if ($columnaExpira !== null && !empty($fila[$columnaExpira])) {
        $marca = strtotime((string) $fila[$columnaExpira]);

        if ($marca !== false && $marca < time()) {
            return 'La credencial vencio el ' . date('d/m/Y', $marca) . '. Pide una nueva a RH.';
        }
    }

    return null;
}

function qr_personal_mensaje(): string
{
    return 'No se pudo leer ' . QR_EMPLEADO_BD . '.' . QR_EMPLEADO_TABLA
        . '. Revisa la configuracion QR_EMPLEADO_* en herramientas/php/api.php.';
}

/** Arma el nombre completo respetando el orden nombre + apellidos. */
function qr_personal_nombre(array $fila, array $mapa): string
{
    $partes = [];

    foreach (['nombre', 'paterno', 'materno'] as $clave) {
        $columna = $mapa[$clave] ?? null;

        if ($columna !== null && isset($fila[$columna]) && trim((string) $fila[$columna]) !== '') {
            $partes[] = trim((string) $fila[$columna]);
        }
    }

    return trim(implode(' ', $partes));
}

/** Oculta token, contrasenas y agrega los campos clave (_NOMINA / _NOMBRE). */
function qr_personal_publico(array $fila, array $mapa): array
{
    $limpia = [];
    $crudo = $mapa['token'] !== null ? (string) ($fila[$mapa['token']] ?? '') : '';
    $mascara = strlen($crudo) > 8
        ? substr($crudo, 0, 4) . str_repeat('*', max(4, strlen($crudo) - 8)) . substr($crudo, -4)
        : '********';
    $sensibles = ['pw', 'password', 'pass', 'clave', 'contrasena', 'contraseña'];

    foreach ($fila as $clave => $valor) {
        if ($mapa['token'] !== null && $clave === $mapa['token']) {
            $limpia[$clave] = $mascara;
            continue;
        }

        if (in_array(strtolower((string) $clave), $sensibles, true)) {
            $limpia[$clave] = '********';
            continue;
        }

        // Si otro campo (por ejemplo ligaQR) repite el token, tambien se tapa.
        if ($crudo !== '' && is_string($valor)) {
            $limpia[$clave] = str_replace($crudo, $mascara, $valor);
            continue;
        }

        $limpia[$clave] = $valor;
    }

    $limpia['_NOMINA'] = $mapa['nomina'] !== null ? ($fila[$mapa['nomina']] ?? null) : null;
    $limpia['_NOMBRE'] = qr_personal_nombre($fila, $mapa);

    return $limpia;
}

function accion_credencial_estado(): array
{
    $contexto = qr_personal_contexto();
    $pdo = $contexto['pdo'];
    $columnas = $contexto['columnas'];

    $base = [
        'base' => QR_EMPLEADO_BD,
        'tabla' => QR_EMPLEADO_TABLA,
        'conexion' => $contexto['conexion'] !== '' ? $contexto['conexion'] : 'sin conexion',
        'usuario_mysql' => $contexto['usuario'],
    ];

    if (!$pdo || $columnas === []) {
        return $base + [
            'disponible' => false,
            'mensaje' => qr_personal_mensaje(),
            'columnas' => [],
            'mapa' => [],
            'muestra' => [],
            'total' => 0,
        ];
    }

    $mapa = qr_personal_mapa();
    $total = 0;
    $muestra = [];

    try {
        $total = (int) $pdo->query('SELECT COUNT(*) FROM ' . QR_EMPLEADO_BD . '.' . QR_EMPLEADO_TABLA)->fetchColumn();

        if ($total > 0) {
            $filas = $pdo->query('SELECT * FROM ' . QR_EMPLEADO_BD . '.' . QR_EMPLEADO_TABLA . ' LIMIT 3')->fetchAll();

            foreach ($filas as $fila) {
                $muestra[] = qr_personal_publico($fila, $mapa);
            }
        }
    } catch (Throwable $e) {
        error_log('[SIAM Herramientas credencial estado] ' . $e->getMessage());
    }

    return $base + [
        'disponible' => true,
        'total' => $total,
        'columnas' => $columnas,
        'mapa' => $mapa,
        'muestra' => $muestra,
        'mensaje' => $mapa['token'] === null
            ? 'No se identifico la columna del token. Define QR_EMPLEADO_COL_TOKEN.'
            : '',
    ];
}

function accion_empleado_token(): array
{
    return resolver_credencial((string) ($_GET['token'] ?? ''));
}

/**
 * Da de alta en tb_usuario a la persona de una credencial valida que todavia
 * no existe en SIAM. Solo administradores y solo si el usuario lo pide.
 */
function accion_importar_empleado(): array
{
    $datos = entrada();
    $resuelto = resolver_credencial((string) ($datos['token'] ?? ''));

    if (($resuelto['configurado'] ?? true) === false) {
        throw new ApiError((string) ($resuelto['mensaje'] ?? 'La tabla de credenciales no esta disponible.'), 400);
    }

    if (($resuelto['encontrado'] ?? false) === false) {
        throw new ApiError('La credencial no existe en el sistema de RH.', 404);
    }

    if (($resuelto['vigente'] ?? true) === false) {
        throw new ApiError((string) ($resuelto['mensaje'] ?? 'La credencial no esta vigente.'), 409);
    }

    if (!empty($resuelto['empleado']['id_usuario'])) {
        return ['creado' => false, 'empleado' => $resuelto['empleado']];
    }

    $credencial = $resuelto['credencial'] ?? [];
    $nomina = (int) ($credencial['_NOMINA'] ?? 0);
    $nombre = trim((string) ($credencial['_NOMBRE'] ?? ''));

    if ($nomina <= 0) {
        throw new ApiError('La credencial no trae numero de nomina; no se puede dar de alta.', 409);
    }

    if ($nombre === '') {
        throw new ApiError('La credencial no trae nombre; no se puede dar de alta.', 409);
    }

    $pdo = db();

    try {
        $st = $pdo->prepare('INSERT INTO tb_usuario (N_NOMINA, NOMBRE_USUARIO, ACTIVO) VALUES (?, ?, 1)');
        $st->execute([$nomina, mb_substr($nombre, 0, 200)]);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? 0) !== 1062) {
            throw $e;
        }
        // Ya existia: se continua con la consulta de abajo.
    }

    $st = $pdo->prepare(
        'SELECT ID_USUARIO, NOMBRE_USUARIO, N_NOMINA, DEPARTAMENTO, PUESTO, ACTIVO
           FROM tb_usuario WHERE N_NOMINA = ? LIMIT 1'
    );
    $st->execute([$nomina]);
    $usuario = $st->fetch();

    if (!$usuario) {
        throw new ApiError('No se pudo dar de alta al empleado.', 500);
    }

    return [
        'creado' => true,
        'empleado' => [
            'nomina' => (int) $usuario['N_NOMINA'],
            'nombre' => trim((string) $usuario['NOMBRE_USUARIO']),
            'id_usuario' => (int) $usuario['ID_USUARIO'],
            'departamento' => (string) $usuario['DEPARTAMENTO'],
            'puesto' => (string) $usuario['PUESTO'],
            'activo' => (int) $usuario['ACTIVO'] === 1,
        ],
    ];
}

/** Resuelve un token o URL de credencial contra la tabla de RH y tb_usuario. */
function resolver_credencial(string $texto): array
{
    $token = qr_token_normalizar($texto);

    if ($token === '') {
        throw new ApiError('Escanea el QR de la credencial o captura el token.', 400);
    }

    $contexto = qr_personal_contexto();
    $pdo = $contexto['pdo'];
    $columnas = $contexto['columnas'];
    $mapa = qr_personal_mapa();

    if (!$pdo || $columnas === []) {
        return [
            'configurado' => false,
            'token' => $token,
            'mensaje' => qr_personal_mensaje(),
        ];
    }

    if ($mapa['token'] === null) {
        return [
            'configurado' => false,
            'token' => $token,
            'mensaje' => 'No se identifico la columna del token en ' . QR_EMPLEADO_BD . '.' . QR_EMPLEADO_TABLA
                . '. Define QR_EMPLEADO_COL_TOKEN en php/api.php.',
        ];
    }

    try {
        $st = $pdo->prepare(
            'SELECT * FROM ' . QR_EMPLEADO_BD . '.' . QR_EMPLEADO_TABLA
            . ' WHERE `' . $mapa['token'] . '` = ? LIMIT 1'
        );
        $st->execute([$token]);
        $fila = $st->fetch();

        if (!$fila) {
            // Algunos sistemas guardan el token hasheado (MD5/SHA1/SHA256).
            try {
                $st = $pdo->prepare(
                    'SELECT * FROM ' . QR_EMPLEADO_BD . '.' . QR_EMPLEADO_TABLA
                    . ' WHERE `' . $mapa['token'] . '` IN (MD5(?), SHA1(?), SHA2(?, 256)) LIMIT 1'
                );
                $st->execute([$token, $token, $token]);
                $fila = $st->fetch();
            } catch (Throwable $e) {
                error_log('[SIAM Herramientas credencial hash] ' . $e->getMessage());
            }
        }
    } catch (Throwable $e) {
        error_log('[SIAM Herramientas credencial token] ' . $e->getMessage());

        return [
            'configurado' => false,
            'token' => $token,
            'mensaje' => qr_personal_mensaje(),
        ];
    }

    if (!$fila) {
        return ['configurado' => true, 'encontrado' => false, 'token' => $token];
    }

    $vencida = qr_personal_vigencia($fila, $mapa);

    if ($vencida !== null) {
        return [
            'configurado' => true,
            'encontrado' => true,
            'vigente' => false,
            'token' => $token,
            'empleado' => null,
            'credencial' => qr_personal_publico($fila, $mapa),
            'mensaje' => $vencida,
        ];
    }

    $nomina = 0;

    if ($mapa['nomina'] !== null && isset($fila[$mapa['nomina']])) {
        $nomina = (int) preg_replace('/\D+/', '', (string) $fila[$mapa['nomina']]);
    }

    $nombreCredencial = qr_personal_nombre($fila, $mapa);
    $usuario = null;

    if ($nomina > 0) {
        $st = db()->prepare(
            'SELECT ID_USUARIO, NOMBRE_USUARIO, N_NOMINA, DEPARTAMENTO, PUESTO, ACTIVO
               FROM tb_usuario WHERE N_NOMINA = ? LIMIT 1'
        );
        $st->execute([$nomina]);
        $usuario = $st->fetch() ?: null;
    }

    if (!$usuario && $nombreCredencial !== '') {
        $st = db()->prepare(
            'SELECT ID_USUARIO, NOMBRE_USUARIO, N_NOMINA, DEPARTAMENTO, PUESTO, ACTIVO
               FROM tb_usuario WHERE UPPER(TRIM(NOMBRE_USUARIO)) = UPPER(?) LIMIT 1'
        );
        $st->execute([$nombreCredencial]);
        $usuario = $st->fetch() ?: null;
    }

    if (!$usuario) {
        return [
            'configurado' => true,
            'encontrado' => true,
            'token' => $token,
            'empleado' => null,
            'credencial' => qr_personal_publico($fila, $mapa),
            'mensaje' => 'La credencial es valida (' . ($nombreCredencial ?: 'sin nombre') . '), pero '
                . ($nomina > 0 ? 'la nomina ' . $nomina : 'la persona')
                . ' no existe en SIAM. Pide que la den de alta en el gestor de usuarios.',
        ];
    }

    return [
        'configurado' => true,
        'encontrado' => true,
        'vigente' => true,
        'token' => $token,
        'empleado' => [
            'nomina' => (int) $usuario['N_NOMINA'],
            'nombre' => trim((string) $usuario['NOMBRE_USUARIO']),
            'id_usuario' => (int) $usuario['ID_USUARIO'],
            'departamento' => (string) $usuario['DEPARTAMENTO'],
            'puesto' => (string) $usuario['PUESTO'],
            'activo' => (int) $usuario['ACTIVO'] === 1,
        ],
        'credencial' => qr_personal_publico($fila, $mapa),
    ];
}

function accion_usuarios(): array
{
    $where = [];

    if (($_GET['incluir_inactivos'] ?? '0') !== '1') {
        $where[] = 'u.ACTIVO = 1';
    }

    $params = [];
    $busqueda = trim((string) ($_GET['q'] ?? ''));

    if ($busqueda !== '') {
        $like = patron_like($busqueda);
        $where[] = '(u.NOMBRE_USUARIO LIKE ? OR CAST(u.N_NOMINA AS CHAR) LIKE ? OR u.PUESTO LIKE ? OR u.DEPARTAMENTO LIKE ?)';
        array_push($params, $like, $like, $like, $like);
    }

    $condicion = $where ? implode(' AND ', $where) : '1=1';

    $st = db()->prepare(
        "SELECT u.ID_USUARIO, u.N_NOMINA AS NOMINA, u.NOMBRE_USUARIO AS NOMBRE,
                u.PUESTO, u.DEPARTAMENTO, u.ACTIVO,
                (SELECT COUNT(*) FROM tb_herr_herramienta h
                  WHERE h.ID_USUARIO_ACTUAL = u.ID_USUARIO AND h.ESTADO = 'PRESTADA') AS PRESTAMOS
         FROM tb_usuario u
         WHERE {$condicion}
         ORDER BY u.ACTIVO DESC, u.NOMBRE_USUARIO ASC
         LIMIT 300"
    );
    $st->execute($params);
    $filas = $st->fetchAll();

    foreach ($filas as &$fila) {
        $fila['ID_USUARIO'] = (int) $fila['ID_USUARIO'];
        $fila['NOMINA'] = (int) $fila['NOMINA'];
        $fila['ACTIVO'] = (int) $fila['ACTIVO'];
        $fila['PRESTAMOS'] = (int) $fila['PRESTAMOS'];
    }
    unset($fila);

    return $filas;
}

/* ---------------------------------------------------------------------
 * Herramientas (escritura)
 * ------------------------------------------------------------------- */

function accion_crear_herramienta(array $sesion): array
{
    $datos = entrada();
    $codigo = strtoupper((string) preg_replace('/\s+/', ' ', texto_requerido($datos, 'codigo', 'codigo', 40)));

    if (!preg_match('/^[A-Z0-9][A-Z0-9._ -]*$/', $codigo)) {
        throw new ApiError('El codigo solo admite letras, numeros, espacio, punto, guion y guion bajo.');
    }

    $idCategoria = entero_opcional($datos, 'id_categoria');

    if ($idCategoria !== null) {
        $st = db()->prepare('SELECT COUNT(*) FROM tb_herr_categoria WHERE ID_CATEGORIA = ? AND ACTIVO = 1');
        $st->execute([$idCategoria]);

        if ((int) $st->fetchColumn() === 0) {
            throw new ApiError('La categoria seleccionada no existe o esta inactiva.');
        }
    }

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $st = $pdo->prepare(
            'INSERT INTO tb_herr_herramienta
                (CODIGO, CODIGO_QR, NOMBRE, DESCRIPCION, ID_CATEGORIA, MARCA, MODELO, NUM_SERIE,
                 UBICACION, UBICACION_ESTANTE,
                 CALIBRACION, PERIODICIDAD_SEMANAS, NOTAS, ESTADO, SEMAFORO, ACTIVO, CREADO_EN, ACTUALIZADO_EN)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, \'DISPONIBLE\', ?, 1, ?, ?)'
        );

        $momento = ahora();
        $st->execute([
            $codigo,
            generar_codigo_qr($codigo),
            texto_requerido($datos, 'nombre', 'nombre', 120),
            texto_opcional($datos, 'descripcion', 255),
            $idCategoria,
            texto_opcional($datos, 'marca', 80),
            texto_opcional($datos, 'modelo', 80),
            texto_opcional($datos, 'num_serie', 80),
            ubicacion_almacen($datos),
            texto_opcional($datos, 'ubicacion_estante', 120),
            fecha_opcional($datos, 'calibracion', 'proximo mantenimiento'),
            semanas_requeridas($datos),
            texto_opcional($datos, 'notas', 1000),
            semaforo_valido($datos['semaforo'] ?? 'VERDE'),
            $momento,
            $momento,
        ]);

        $id = (int) $pdo->lastInsertId();
        registrar_movimiento($pdo, $id, 'ALTA', null, 'DISPONIBLE', null, 'Registro inicial', $sesion, $momento, semaforo_valido($datos['semaforo'] ?? 'VERDE'));

        $pdo->commit();
    } catch (PDOException $e) {
        $pdo->rollBack();

        if (($e->errorInfo[1] ?? 0) === 1062) {
            throw new ApiError('Ya existe una herramienta con ese codigo.', 409);
        }

        throw $e;
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    $herramienta = obtener_herramienta($id) ?? [];
    sincronizar_reporte_herramienta($herramienta, true, (int) ($sesion['id'] ?? 0));

    return $herramienta;
}

function accion_editar_herramienta(array $sesion): array
{
    $datos = entrada();
    $id = entero_requerido($datos, 'id', 'herramienta');
    $actual = obtener_herramienta($id);

    if ($actual === null) {
        throw new ApiError('La herramienta no existe.', 404);
    }

    $codigo = strtoupper((string) preg_replace('/\s+/', ' ', texto_requerido($datos, 'codigo', 'codigo', 40)));

    if (!preg_match('/^[A-Z0-9][A-Z0-9._ -]*$/', $codigo)) {
        throw new ApiError('El codigo solo admite letras, numeros, espacio, punto, guion y guion bajo.');
    }

    $idCategoria = entero_opcional($datos, 'id_categoria');

    if ($idCategoria !== null) {
        $st = db()->prepare('SELECT COUNT(*) FROM tb_herr_categoria WHERE ID_CATEGORIA = ? AND ACTIVO = 1');
        $st->execute([$idCategoria]);

        if ((int) $st->fetchColumn() === 0) {
            throw new ApiError('La categoria seleccionada no existe o esta inactiva.');
        }
    }

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $st = $pdo->prepare(
            'UPDATE tb_herr_herramienta SET
                CODIGO = ?, NOMBRE = ?, DESCRIPCION = ?, ID_CATEGORIA = ?, MARCA = ?, MODELO = ?,
                NUM_SERIE = ?, UBICACION = ?, UBICACION_ESTANTE = ?, CALIBRACION = ?, PERIODICIDAD_SEMANAS = ?, NOTAS = ?,
                SEMAFORO = ?, ACTUALIZADO_EN = ?
             WHERE ID_HERRAMIENTA = ?'
        );

        $momento = ahora();
        $semaforo = semaforo_valido($datos['semaforo'] ?? $actual['SEMAFORO'] ?? 'VERDE');

        $st->execute([
            $codigo,
            texto_requerido($datos, 'nombre', 'nombre', 120),
            texto_opcional($datos, 'descripcion', 255),
            $idCategoria,
            texto_opcional($datos, 'marca', 80),
            texto_opcional($datos, 'modelo', 80),
            texto_opcional($datos, 'num_serie', 80),
            ubicacion_almacen($datos),
            texto_opcional($datos, 'ubicacion_estante', 120),
            fecha_opcional($datos, 'calibracion', 'proximo mantenimiento'),
            semanas_requeridas($datos),
            texto_opcional($datos, 'notas', 1000),
            $semaforo,
            $momento,
            $id,
        ]);

        registrar_movimiento(
            $pdo, $id, 'EDICION', null, $actual['ESTADO'], null,
            texto_opcional($datos, 'observaciones', 255) ?? 'Datos de la herramienta actualizados',
            $sesion, $momento, $semaforo
        );

        $pdo->commit();
    } catch (PDOException $e) {
        $pdo->rollBack();

        if (($e->errorInfo[1] ?? 0) === 1062) {
            throw new ApiError('Ya existe otra herramienta con ese codigo.', 409);
        }

        throw $e;
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    $herramienta = obtener_herramienta($id) ?? [];
    sincronizar_reporte_herramienta($herramienta, true, (int) ($sesion['id'] ?? 0));

    return $herramienta;
}

function accion_baja_herramienta(array $sesion): array
{
    $datos = entrada();
    $id = entero_requerido($datos, 'id', 'herramienta');
    $nota = nota_requerida($datos, 'la baja');

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $herramienta = herramienta_bloqueada($pdo, $id);

        if ($herramienta['ESTADO'] === 'PRESTADA') {
            throw new ApiError('No se puede dar de baja una herramienta que esta prestada.', 409);
        }

        if ($herramienta['ESTADO'] === 'BAJA') {
            throw new ApiError('La herramienta ya esta dada de baja.', 409);
        }

        $momento = ahora();
        $semaforo = semaforo_valido($datos['semaforo'] ?? $herramienta['SEMAFORO'] ?? 'VERDE');

        $pdo->prepare("UPDATE tb_herr_herramienta SET ESTADO = 'BAJA', SEMAFORO = ?, FECHA_BAJA = ?, ACTUALIZADO_EN = ? WHERE ID_HERRAMIENTA = ?")
            ->execute([$semaforo, $momento, $momento, $id]);

        registrar_movimiento($pdo, $id, 'BAJA', null, 'BAJA', null, $nota, $sesion, $momento, $semaforo);

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    $herramienta = obtener_herramienta($id) ?? [];
    sincronizar_reporte_herramienta($herramienta, false, (int) ($sesion['id'] ?? 0));

    return $herramienta;
}

function accion_reactivar_baja(array $sesion): array
{
    $datos = entrada();
    $id = entero_requerido($datos, 'id', 'herramienta');
    $nota = nota_requerida($datos, 'la reactivacion');

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $herramienta = herramienta_bloqueada($pdo, $id);

        if ($herramienta['ESTADO'] !== 'BAJA') {
            throw new ApiError('Solo se pueden reactivar herramientas dadas de baja.', 409);
        }

        $momento = ahora();
        $semaforo = semaforo_valido($datos['semaforo'] ?? $herramienta['SEMAFORO'] ?? 'VERDE');

        $pdo->prepare("UPDATE tb_herr_herramienta SET ESTADO = 'DISPONIBLE', SEMAFORO = ?, FECHA_BAJA = NULL, ACTUALIZADO_EN = ? WHERE ID_HERRAMIENTA = ?")
            ->execute([$semaforo, $momento, $id]);

        registrar_movimiento($pdo, $id, 'REACTIVACION', null, 'DISPONIBLE', null, $nota, $sesion, $momento, $semaforo);

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    $herramienta = obtener_herramienta($id) ?? [];
    sincronizar_reporte_herramienta($herramienta, true, (int) ($sesion['id'] ?? 0), true);

    return $herramienta;
}

/* ---------------------------------------------------------------------
 * Categorias
 * ------------------------------------------------------------------- */

function accion_crear_categoria(): array
{
    $datos = entrada();
    $nombre = texto_requerido($datos, 'nombre', 'nombre', 80);

    try {
        $st = db()->prepare('INSERT INTO tb_herr_categoria (NOMBRE, DESCRIPCION, ACTIVO, CREADO_EN) VALUES (?, ?, 1, ?)');
        $st->execute([$nombre, texto_opcional($datos, 'descripcion', 255), ahora()]);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? 0) === 1062) {
            throw new ApiError('Ya existe una categoria con ese nombre.', 409);
        }
        throw $e;
    }

    return ['id' => (int) db()->lastInsertId()];
}

function accion_editar_categoria(): array
{
    $datos = entrada();
    $id = entero_requerido($datos, 'id', 'categoria');

    $st = db()->prepare('SELECT COUNT(*) FROM tb_herr_categoria WHERE ID_CATEGORIA = ?');
    $st->execute([$id]);

    if ((int) $st->fetchColumn() === 0) {
        throw new ApiError('La categoria no existe.', 404);
    }

    try {
        $st = db()->prepare('UPDATE tb_herr_categoria SET NOMBRE = ?, DESCRIPCION = ? WHERE ID_CATEGORIA = ?');
        $st->execute([texto_requerido($datos, 'nombre', 'nombre', 80), texto_opcional($datos, 'descripcion', 255), $id]);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? 0) === 1062) {
            throw new ApiError('Ya existe una categoria con ese nombre.', 409);
        }
        throw $e;
    }

    return ['id' => $id];
}

function accion_baja_categoria(): array
{
    $datos = entrada();
    $id = entero_requerido($datos, 'id', 'categoria');

    $st = db()->prepare("SELECT COUNT(*) FROM tb_herr_herramienta WHERE ID_CATEGORIA = ? AND ESTADO <> 'BAJA'");
    $st->execute([$id]);

    if ((int) $st->fetchColumn() > 0) {
        throw new ApiError('No se puede desactivar una categoria con herramientas activas.', 409);
    }

    db()->prepare('UPDATE tb_herr_categoria SET ACTIVO = 0 WHERE ID_CATEGORIA = ?')->execute([$id]);

    return ['id' => $id];
}

function accion_reactivar_categoria(): array
{
    $datos = entrada();
    $id = entero_requerido($datos, 'id', 'categoria');

    db()->prepare('UPDATE tb_herr_categoria SET ACTIVO = 1 WHERE ID_CATEGORIA = ?')->execute([$id]);

    return ['id' => $id];
}

/* ---------------------------------------------------------------------
 * Operaciones de pañol
 * ------------------------------------------------------------------- */

function accion_prestar(array $sesion): array
{
    $datos = entrada();
    $idHerramienta = entero_requerido($datos, 'id_herramienta', 'herramienta');
    $idUsuario = entero_requerido($datos, 'id_usuario', 'usuario');
    $observaciones = nota_requerida($datos, 'el prestamo');
    $fechaLimite = calcular_fecha_limite($datos);

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $herramienta = herramienta_bloqueada($pdo, $idHerramienta);

        if ($herramienta['ESTADO'] !== 'DISPONIBLE') {
            throw new ApiError('La herramienta no esta disponible. Estado actual: ' . $herramienta['ESTADO'] . '.', 409);
        }

        $st = $pdo->prepare('SELECT ID_USUARIO, N_NOMINA, NOMBRE_USUARIO FROM tb_usuario WHERE ID_USUARIO = ? AND ACTIVO = 1');
        $st->execute([$idUsuario]);

        if (!$st->fetch()) {
            throw new ApiError('El usuario no existe o esta inactivo.', 409);
        }

        $momento = ahora();
        $semaforo = semaforo_valido($datos['semaforo'] ?? $herramienta['SEMAFORO'] ?? 'VERDE');

        $st = $pdo->prepare(
            "UPDATE tb_herr_herramienta
             SET ESTADO = 'PRESTADA', SEMAFORO = ?, ID_USUARIO_ACTUAL = ?, FECHA_PRESTAMO = ?, FECHA_LIMITE = ?, ACTUALIZADO_EN = ?
             WHERE ID_HERRAMIENTA = ?"
        );
        $st->execute([$semaforo, $idUsuario, $momento, $fechaLimite, $momento, $idHerramienta]);

        registrar_movimiento($pdo, $idHerramienta, 'PRESTAMO', $idUsuario, 'PRESTADA', $fechaLimite,
            $observaciones, $sesion, $momento, $semaforo);

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    return obtener_herramienta($idHerramienta) ?? [];
}

function accion_prestar_multiple(array $sesion): array
{
    $datos = entrada();
    $idUsuario = entero_requerido($datos, 'id_usuario', 'usuario');
    $ids = array_values(array_unique(array_map('intval', (array) ($datos['ids'] ?? []))));
    $ids = array_values(array_filter($ids, static fn (int $id): bool => $id > 0));

    if ($ids === []) {
        throw new ApiError('Selecciona al menos una herramienta.', 400);
    }

    if (count($ids) > 50) {
        throw new ApiError('Puedes prestar como maximo 50 herramientas en un mismo movimiento.', 400);
    }

    $observaciones = nota_requerida($datos, 'el prestamo');
    $fechaLimite = calcular_fecha_limite($datos);

    $pdo = db();
    $pdo->beginTransaction();

    $herramientas = [];

    try {
        $st = $pdo->prepare('SELECT ID_USUARIO FROM tb_usuario WHERE ID_USUARIO = ? AND ACTIVO = 1');
        $st->execute([$idUsuario]);

        if (!$st->fetch()) {
            throw new ApiError('El usuario no existe o esta inactivo.', 409);
        }

        sort($ids);

        foreach ($ids as $id) {
            $herramienta = herramienta_bloqueada($pdo, $id);

            if ($herramienta['ESTADO'] !== 'DISPONIBLE') {
                throw new ApiError(
                    'La herramienta ' . $herramienta['CODIGO'] . ' ya no esta disponible (estado ' . $herramienta['ESTADO'] . ').',
                    409
                );
            }

            $herramientas[$id] = $herramienta;
        }

        $momento = ahora();

        $st = $pdo->prepare(
            "UPDATE tb_herr_herramienta
             SET ESTADO = 'PRESTADA', SEMAFORO = ?, ID_USUARIO_ACTUAL = ?, FECHA_PRESTAMO = ?, FECHA_LIMITE = ?, ACTUALIZADO_EN = ?
             WHERE ID_HERRAMIENTA = ?"
        );

        foreach ($herramientas as $id => $herramienta) {
            $semaforo = semaforo_valido($datos['semaforo'] ?? $herramienta['SEMAFORO'] ?? 'VERDE');
            $st->execute([$semaforo, $idUsuario, $momento, $fechaLimite, $momento, $id]);

            registrar_movimiento(
                $pdo,
                $id,
                'PRESTAMO',
                $idUsuario,
                'PRESTADA',
                $fechaLimite,
                $observaciones,
                $sesion,
                $momento,
                $semaforo
            );
        }

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    return ['cantidad' => count($herramientas), 'ids' => array_keys($herramientas)];
}

function accion_reportes(): array
{
    $dias = (int) ($_GET['dias'] ?? 90);

    if (!in_array($dias, [30, 90, 180, 365], true)) {
        $dias = 90;
    }

    $desde = date('Y-m-d 00:00:00', strtotime('-' . $dias . ' days'));
    $ahora = ahora();

    $pdo = db();
    $st = $pdo->prepare(
        "SELECT p.ID_MOVIMIENTO, p.FECHA AS PRESTADO, p.FECHA_LIMITE,
                p.ID_USUARIO, u.NOMBRE_USUARIO, u.N_NOMINA, u.DEPARTAMENTO,
                p.ID_HERRAMIENTA, h.CODIGO, h.NOMBRE AS HERRAMIENTA,
                (SELECT MIN(d.FECHA)
                   FROM tb_herr_movimiento d
                  WHERE d.ID_HERRAMIENTA = p.ID_HERRAMIENTA
                    AND d.TIPO IN ('DEVOLUCION', 'MANTENIMIENTO', 'BAJA')
                    AND d.FECHA > p.FECHA) AS DEVUELTO
         FROM tb_herr_movimiento p
         LEFT JOIN tb_usuario u ON u.ID_USUARIO = p.ID_USUARIO
         LEFT JOIN tb_herr_herramienta h ON h.ID_HERRAMIENTA = p.ID_HERRAMIENTA
         WHERE p.TIPO = 'PRESTAMO'
           AND p.FECHA >= ?
           AND (p.OBSERVACIONES IS NULL OR p.OBSERVACIONES NOT LIKE 'Renovacion:%')
         ORDER BY p.FECHA DESC
         LIMIT 3000"
    );
    $st->execute([$desde]);

    $usuarios = [];
    $departamentos = [];
    $herramientas = [];
    $totales = ['prestamos' => 0, 'activos' => 0, 'devueltos' => 0, 'retrasos' => 0, 'dias' => 0, 'cuenta' => 0];

    $base = static function (string $nombre, string $extra = ''): array {
        return [
            'NOMBRE' => $nombre,
            'EXTRA' => $extra,
            'PRESTAMOS' => 0,
            'ACTIVOS' => 0,
            'DEVUELTOS' => 0,
            'RETRASOS' => 0,
            'DIAS' => 0,
            'CUENTA' => 0,
        ];
    };

    foreach ($st->fetchAll() as $fila) {
        $prestado = (string) $fila['PRESTADO'];
        $devuelto = $fila['DEVUELTO'] !== null ? (string) $fila['DEVUELTO'] : null;
        $limite = $fila['FECHA_LIMITE'] !== null ? (string) $fila['FECHA_LIMITE'] : null;

        $fin = $devuelto ?? $ahora;
        $diasUso = max(0, (int) round((strtotime($fin) - strtotime($prestado)) / 86400));
        $retraso = $limite !== null && strtotime($fin) > strtotime($limite) ? 1 : 0;

        $claveUsuario = (int) ($fila['ID_USUARIO'] ?? 0);
        $nombreUsuario = $fila['NOMBRE_USUARIO'] !== null ? (string) $fila['NOMBRE_USUARIO'] : 'Sin usuario asignado';
        $nomina = $fila['N_NOMINA'] !== null ? (string) $fila['N_NOMINA'] : '';
        $departamento = $fila['DEPARTAMENTO'] !== null && $fila['DEPARTAMENTO'] !== ''
            ? (string) $fila['DEPARTAMENTO']
            : 'Sin departamento';

        if (!isset($usuarios[$claveUsuario])) {
            $usuarios[$claveUsuario] = $base($nombreUsuario, $nomina);
            $usuarios[$claveUsuario]['DEPARTAMENTO'] = $departamento;
        }

        if (!isset($departamentos[$departamento])) {
            $departamentos[$departamento] = $base($departamento);
        }

        $claveHerramienta = (int) $fila['ID_HERRAMIENTA'];

        if (!isset($herramientas[$claveHerramienta])) {
            $herramientas[$claveHerramienta] = $base((string) $fila['HERRAMIENTA'], (string) $fila['CODIGO']);
        }

        foreach ([&$usuarios[$claveUsuario], &$departamentos[$departamento], &$herramientas[$claveHerramienta]] as &$destino) {
            $destino['PRESTAMOS']++;
            $destino['DIAS'] += $diasUso;
            $destino['CUENTA']++;

            if ($devuelto === null) {
                $destino['ACTIVOS']++;
            } else {
                $destino['DEVUELTOS']++;
            }

            $destino['RETRASOS'] += $retraso;
        }
        unset($destino);

        $totales['prestamos']++;
        $totales['dias'] += $diasUso;
        $totales['cuenta']++;
        $totales['retrasos'] += $retraso;
        $totales['activos'] += $devuelto === null ? 1 : 0;
        $totales['devueltos'] += $devuelto === null ? 0 : 1;
    }

    $formatear = static function (array $filas): array {
        $salida = [];

        foreach ($filas as $fila) {
            $fila['DIAS_PROMEDIO'] = $fila['CUENTA'] > 0 ? round($fila['DIAS'] / $fila['CUENTA'], 1) : 0;
            $salida[] = $fila;
        }

        usort($salida, static fn (array $a, array $b): int => $b['PRESTAMOS'] <=> $a['PRESTAMOS']);

        return $salida;
    };

    return [
        'dias' => $dias,
        'desde' => date('d/m/Y', strtotime($desde)),
        'resumen' => [
            'prestamos' => $totales['prestamos'],
            'activos' => $totales['activos'],
            'devueltos' => $totales['devueltos'],
            'retrasos' => $totales['retrasos'],
            'dias_promedio' => $totales['cuenta'] > 0 ? round($totales['dias'] / $totales['cuenta'], 1) : 0,
            'cumplimiento' => $totales['prestamos'] > 0
                ? round((($totales['prestamos'] - $totales['retrasos']) / $totales['prestamos']) * 100, 1)
                : 100.0,
        ],
        'usuarios' => $formatear($usuarios),
        'departamentos' => $formatear($departamentos),
        'herramientas' => $formatear($herramientas),
    ];
}

function accion_renovar(array $sesion): array
{
    $datos = entrada();
    $idHerramienta = entero_requerido($datos, 'id_herramienta', 'herramienta');
    $observaciones = nota_requerida($datos, 'la renovacion');
    $nuevaFecha = calcular_fecha_limite($datos);

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $herramienta = herramienta_bloqueada($pdo, $idHerramienta);

        if ($herramienta['ESTADO'] !== 'PRESTADA') {
            throw new ApiError('Solo se pueden renovar herramientas prestadas.', 409);
        }

        $anterior = $herramienta['FECHA_LIMITE'];

        if ($anterior !== null && $nuevaFecha <= $anterior) {
            $fechaAnterior = date('d/m/Y H:i', strtotime((string) $anterior));
            throw new ApiError("La nueva fecha limite debe ser posterior a la actual ({$fechaAnterior}).", 409);
        }

        $momento = ahora();
        $semaforo = semaforo_valido($datos['semaforo'] ?? $herramienta['SEMAFORO'] ?? 'VERDE');

        $pdo->prepare('UPDATE tb_herr_herramienta SET FECHA_LIMITE = ?, SEMAFORO = ?, ACTUALIZADO_EN = ? WHERE ID_HERRAMIENTA = ?')
            ->execute([$nuevaFecha, $semaforo, $momento, $idHerramienta]);

        $detalle = 'Renovacion: nueva fecha limite ' . date('d/m/Y H:i', strtotime($nuevaFecha)) . ' · ' . $observaciones;

        registrar_movimiento(
            $pdo,
            $idHerramienta,
            'PRESTAMO',
            $herramienta['ID_USUARIO_ACTUAL'] !== null ? (int) $herramienta['ID_USUARIO_ACTUAL'] : null,
            'PRESTADA',
            $nuevaFecha,
            $detalle,
            $sesion,
            $momento,
            $semaforo
        );

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    return obtener_herramienta($idHerramienta) ?? [];
}

function accion_devolver(array $sesion): array{
    $datos = entrada();
    $idHerramienta = entero_requerido($datos, 'id_herramienta', 'herramienta');
    $requiereMantenimiento = booleano($datos['requiere_mantenimiento'] ?? false);
    $nuevoEstado = $requiereMantenimiento ? 'MANTENIMIENTO' : 'DISPONIBLE';
    $nota = nota_requerida($datos, 'la devolucion');

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $herramienta = herramienta_bloqueada($pdo, $idHerramienta);

        if ($herramienta['ESTADO'] !== 'PRESTADA') {
            throw new ApiError('La herramienta no esta prestada actualmente.', 409);
        }

        $idUsuario = $herramienta['ID_USUARIO_ACTUAL'] !== null ? (int) $herramienta['ID_USUARIO_ACTUAL'] : null;
        $momento = ahora();
        $semaforo = semaforo_valido($datos['semaforo'] ?? $herramienta['SEMAFORO'] ?? 'VERDE');

        $st = $pdo->prepare(
            'UPDATE tb_herr_herramienta
             SET ESTADO = ?, SEMAFORO = ?, ID_USUARIO_ACTUAL = NULL, FECHA_PRESTAMO = NULL, FECHA_LIMITE = NULL, ACTUALIZADO_EN = ?
             WHERE ID_HERRAMIENTA = ?'
        );
        $st->execute([$nuevoEstado, $semaforo, $momento, $idHerramienta]);

        registrar_movimiento($pdo, $idHerramienta, 'DEVOLUCION', $idUsuario, $nuevoEstado, null,
            $nota, $sesion, $momento, $semaforo);

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    return obtener_herramienta($idHerramienta) ?? [];
}

function accion_mantenimiento(array $sesion): array
{
    $datos = entrada();
    $idHerramienta = entero_requerido($datos, 'id_herramienta', 'herramienta');
    $nota = nota_requerida($datos, 'el mantenimiento');

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $herramienta = herramienta_bloqueada($pdo, $idHerramienta);

        if ($herramienta['ESTADO'] === 'PRESTADA') {
            throw new ApiError('Primero registra la devolucion de la herramienta.', 409);
        }

        if ($herramienta['ESTADO'] !== 'DISPONIBLE') {
            throw new ApiError('La herramienta no esta disponible para enviar a mantenimiento.', 409);
        }

        $momento = ahora();
        $semaforo = semaforo_valido($datos['semaforo'] ?? $herramienta['SEMAFORO'] ?? 'VERDE');

        $pdo->prepare("UPDATE tb_herr_herramienta SET ESTADO = 'MANTENIMIENTO', SEMAFORO = ?, ACTUALIZADO_EN = ? WHERE ID_HERRAMIENTA = ?")
            ->execute([$semaforo, $momento, $idHerramienta]);

        registrar_movimiento($pdo, $idHerramienta, 'MANTENIMIENTO', null, 'MANTENIMIENTO', null,
            $nota, $sesion, $momento, $semaforo);

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    return obtener_herramienta($idHerramienta) ?? [];
}

function accion_reactivar_mantenimiento(array $sesion): array
{
    $datos = entrada();
    $idHerramienta = entero_requerido($datos, 'id_herramienta', 'herramienta');
    $nota = nota_requerida($datos, 'la reactivacion');

    $pdo = db();
    $pdo->beginTransaction();

    try {
        $herramienta = herramienta_bloqueada($pdo, $idHerramienta);

        if ($herramienta['ESTADO'] !== 'MANTENIMIENTO') {
            throw new ApiError('La herramienta no esta en mantenimiento.', 409);
        }

        $momento = ahora();
        $semaforo = semaforo_valido($datos['semaforo'] ?? $herramienta['SEMAFORO'] ?? 'VERDE');

        $pdo->prepare("UPDATE tb_herr_herramienta SET ESTADO = 'DISPONIBLE', SEMAFORO = ?, ACTUALIZADO_EN = ? WHERE ID_HERRAMIENTA = ?")
            ->execute([$semaforo, $momento, $idHerramienta]);

        registrar_movimiento($pdo, $idHerramienta, 'REACTIVACION', null, 'DISPONIBLE', null,
            $nota, $sesion, $momento, $semaforo);

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    return obtener_herramienta($idHerramienta) ?? [];
}

/* ---------------------------------------------------------------------
 * Despacho
 * ------------------------------------------------------------------- */

try {
    $accion = (string) ($_GET['accion'] ?? '');
    $metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    $sesion = requerir_sesion();

    if (in_array($accion, ACCIONES_ESCRITURA, true) && $metodo !== 'POST') {
        throw new ApiError('Metodo no permitido.', 405);
    }

    if ($metodo !== 'GET' && $metodo !== 'POST') {
        throw new ApiError('Metodo no permitido.', 405);
    }

    if ($metodo === 'POST' && in_array($accion, ACCIONES_ESCRITURA, true)) {
        validar_csrf();
    }

    $accionesAdmin = [
        'crear_herramienta', 'editar_herramienta', 'baja_herramienta', 'reactivar_baja',
        'crear_categoria', 'editar_categoria', 'baja_categoria', 'reactivar_categoria',
        'importar_empleado',
    ];

    if (in_array($accion, $accionesAdmin, true)) {
        requerir_admin();
    }

    $data = match ($accion) {
        'sesion'                  => accion_sesion($sesion),
        'resumen'                 => accion_resumen(),
        'herramientas'            => accion_herramientas(),
        'herramienta'             => accion_herramienta(),
    'reportes'                => accion_reportes(),
        'historial'               => accion_historial(),
        'categorias'              => accion_categorias(),
        'ubicaciones'             => accion_ubicaciones(),
        'estantes'                => accion_estantes(),
        'sugerir_codigo'          => accion_sugerir_codigo(),
        'herramienta_qr'          => accion_herramienta_qr(),
        'empleado_token'          => accion_empleado_token(),
        'credencial_estado'       => accion_credencial_estado(),
        'importar_empleado'       => accion_importar_empleado(),
        'usuarios'                => accion_usuarios(),

        'crear_herramienta'       => accion_crear_herramienta($sesion),
        'editar_herramienta'      => accion_editar_herramienta($sesion),
        'baja_herramienta'        => accion_baja_herramienta($sesion),
        'reactivar_baja'          => accion_reactivar_baja($sesion),

        'crear_categoria'         => accion_crear_categoria(),
        'editar_categoria'        => accion_editar_categoria(),
        'baja_categoria'          => accion_baja_categoria(),
        'reactivar_categoria'     => accion_reactivar_categoria(),

        'prestar'                 => accion_prestar($sesion),
    'prestar_multiple'        => accion_prestar_multiple($sesion),
        'devolver'                => accion_devolver($sesion),
        'renovar'                 => accion_renovar($sesion),
        'mantenimiento'           => accion_mantenimiento($sesion),
        'reactivar_mantenimiento' => accion_reactivar_mantenimiento($sesion),

        default                   => throw new ApiError('Accion no reconocida.', 404),
    };

    responder(['ok' => true, 'data' => $data, 'csrf' => csrf_token()]);
} catch (ApiError $e) {
    responder(['ok' => false, 'error' => $e->getMessage()], $e->estadoHttp);
} catch (PDOException $e) {
    error_log('[SIAM Herramientas] ' . $e->getMessage());
    $mensaje = 'No se pudo completar la operacion en la base de datos.';
    $extra = getenv('SIAM_HERR_DEBUG') === '1' ? ['detalle' => $e->getMessage()] : [];
    responder(['ok' => false, 'error' => $mensaje] + $extra, 500);
} catch (Throwable $e) {
    error_log('[SIAM Herramientas] ' . $e->getMessage());
    $mensaje = 'Ocurrio un error inesperado.';
    $extra = getenv('SIAM_HERR_DEBUG') === '1' ? ['detalle' => $e->getMessage()] : [];
    responder(['ok' => false, 'error' => $mensaje] + $extra, 500);
}
