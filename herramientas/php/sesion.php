<?php
declare(strict_types=1);

require_once __DIR__ . '/conexion.php';

/**
 * Toma la sesion que SIAM crea en php/sesion/iniciar_sesion.php:
 *   $_SESSION['user_id']    -> ID_ADMIN
 *   $_SESSION['almacen']    -> almacen visible
 *   $_SESSION['privilegios']-> NIVEL_PRIVILEGIO
 */
function iniciar_sesion(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        @session_start();
    }
}

/* Solo en la copia local: si existe php/local_dev.php se carga para entrar sin
   el login de SIAM. Ese archivo no se publica y ademas valida que el host sea
   localhost, asi que en el servidor no tiene ningun efecto. */
$rutaDev = __DIR__ . '/local_dev.php';

if (is_file($rutaDev)) {
    iniciar_sesion();
    require_once $rutaDev;
}

function sesion_actual(): array
{
    static $sesion = null;

    if ($sesion !== null) {
        return $sesion;
    }

    iniciar_sesion();

    $id = isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : 0;

    if ($id <= 0) {
        return $sesion = [
            'autenticado' => false,
            'id'          => 0,
            'usuario'     => '',
            'nombre'      => '',
            'almacen'     => '',
            'privilegios' => 0,
            'es_admin'    => false,
        ];
    }

    $st = db()->prepare(
        'SELECT ID_ADMIN, NOMBRE_ADMIN, USUARIO_ADMIN, ALMACEN, NIVEL_PRIVILEGIO
         FROM tb_admin WHERE ID_ADMIN = ? LIMIT 1'
    );
    $st->execute([$id]);
    $fila = $st->fetch() ?: [];

    $privilegios = isset($_SESSION['privilegios'])
        ? (int) $_SESSION['privilegios']
        : (int) ($fila['NIVEL_PRIVILEGIO'] ?? 0);

    return $sesion = [
        'autenticado' => true,
        'id'          => $id,
        'usuario'     => (string) ($fila['USUARIO_ADMIN'] ?? ''),
        'nombre'      => (string) ($fila['NOMBRE_ADMIN'] ?? ($fila['USUARIO_ADMIN'] ?? 'Usuario')),
        'almacen'     => (string) ($fila['ALMACEN'] ?? ($_SESSION['almacen'] ?? '')),
        'privilegios' => $privilegios,
        'es_admin'    => $privilegios === 1,
    ];
}

function requerir_sesion(): array
{
    $sesion = sesion_actual();

    if (!$sesion['autenticado']) {
        throw new ApiError('Tu sesion de SIAM no esta activa. Inicia sesion y vuelve a intentarlo.', 401);
    }

    return $sesion;
}

function requerir_admin(): array
{
    $sesion = requerir_sesion();

    if (!$sesion['es_admin']) {
        throw new ApiError('No tienes privilegios para administrar el inventario de herramientas.', 403);
    }

    return $sesion;
}

function csrf_token(): string
{
    iniciar_sesion();

    if (empty($_SESSION['herr_csrf']) || !is_string($_SESSION['herr_csrf'])) {
        $_SESSION['herr_csrf'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['herr_csrf'];
}

function validar_csrf(): void
{
    iniciar_sesion();

    $enviado  = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    $guardado = (string) ($_SESSION['herr_csrf'] ?? '');

    if ($guardado === '' || !hash_equals($guardado, $enviado)) {
        throw new ApiError('Token de seguridad invalido. Recarga la pagina.', 403);
    }
}
