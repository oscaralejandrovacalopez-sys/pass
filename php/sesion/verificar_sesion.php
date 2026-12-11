<?php
header('Content-Type: text/html; charset=UTF-8');
//si hay sesion regresa el id y si no, redirecciona al index
// Tiempo en segundos (ejemplo: 2 horas)
$tiempo = 7200;

// Configurar duración de la cookie
session_set_cookie_params([
    'lifetime' => $tiempo,
    'path' => '/',
    'domain' => '', // vacío = dominio actual
    'secure' => isset($_SERVER['HTTPS']), // true si es HTTPS
    'httponly' => true,
    'samesite'=> 'Lax'
]);

// Configurar duración en el servidor
ini_set('session.gc_maxlifetime', $tiempo);
session_start();
// echo '<pre>'; print_r($_SESSION); echo '</pre>';
if (!isset($_SESSION['user_id'])) {
    header('location: ../');
    // echo './';
}else{
    $datos=array();
    // echo json_encode($_SESSION );
    $datos["ID"] = $_SESSION['user_id'];
    $datos["almacen"] = $_SESSION['almacen'];
    $datos["privilegios"] = $_SESSION['privilegios'];
    echo json_encode($datos);
}


?>
