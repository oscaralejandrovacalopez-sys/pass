<?php
declare(strict_types=1);

/**
 * SOLO PARA LA COPIA LOCAL (XAMPP).
 *
 * Entra automaticamente como administrador para revisar los cambios sin
 * pasar por el login de SIAM. Tiene dos candados:
 *   1. Este archivo NO se sube al servidor (esta en .gitignore).
 *   2. Aunque se subiera, solo actua si el host es localhost/127.0.0.1.
 *
 * No contiene contrasenas.
 */

if (PHP_SAPI === 'cli') {
    return;
}

$hostActual = strtolower((string) ($_SERVER['SERVER_NAME'] ?? ($_SERVER['HTTP_HOST'] ?? '')));
$hostActual = preg_replace('/:\d+$/', '', $hostActual) ?? '';

if (!in_array($hostActual, ['localhost', '127.0.0.1', '::1'], true)) {
    return;
}

if (session_status() === PHP_SESSION_NONE) {
    @session_start();
}

if (empty($_SESSION['user_id'])) {
    try {
        $st = db()->prepare("SELECT ID_ADMIN, USUARIO_ADMIN, ALMACEN FROM tb_admin WHERE USUARIO_ADMIN = 'HMSDark' LIMIT 1");
        $st->execute();
        $admin = $st->fetch() ?: null;

        if (!$admin) {
            $st = db()->query('SELECT ID_ADMIN, USUARIO_ADMIN, ALMACEN FROM tb_admin ORDER BY ID_ADMIN ASC LIMIT 1');
            $admin = $st ? $st->fetch() : null;
        }
    } catch (Throwable $e) {
        $admin = null;
    }

    $_SESSION['user_id'] = $admin ? (int) $admin['ID_ADMIN'] : 31;
    $_SESSION['almacen'] = $admin['ALMACEN'] ?? 'ALMACEN GENERAL';
    $_SESSION['privilegios'] = 1;
} else {
    // Asegura privilegios de administrador en la copia local.
    $_SESSION['privilegios'] = 1;
}
