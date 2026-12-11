<?php
/**
 * Cambia el almacén de trabajo de la sesión actual.
 *
 * El botón "Iniciar ajuste", entradas, salidas, gráficas y reportes semanales
 * exigen que $_SESSION['almacen'] sea UN solo id: si el usuario tiene varios
 * almacenes en ALMACENES_VISTA, el JS muestra "Seleccione solo un almacen".
 * Este endpoint permite elegir uno sin tocar tb_admin.
 *
 * Entrada JSON: {"almacen": "6"}  o  {"almacen": "TODOS"}
 * Solo se acepta un id que esté dentro de los ALMACENES_VISTA del usuario.
 */
header('Content-Type: application/json; charset=UTF-8');
include "../query_general/conexion.php"; // session_start() + $connection

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["ok" => false, "error" => "sin_sesion"]);
    exit;
}

$entrada = json_decode(file_get_contents('php://input'), true);
$pedido  = isset($entrada['almacen']) ? trim((string) $entrada['almacen']) : '';
$id      = (int) $_SESSION['user_id'];

$query = $connection->prepare("SELECT ALMACENES_VISTA FROM tb_admin WHERE ID_ADMIN = :id LIMIT 1");
$query->bindParam(":id", $id, PDO::PARAM_INT);
$query->execute();
$fila = $query->fetch(PDO::FETCH_ASSOC);

if (!$fila) {
    http_response_code(404);
    echo json_encode(["ok" => false, "error" => "usuario_no_encontrado"]);
    exit;
}

$vista = (string) $fila["ALMACENES_VISTA"];

// "TODOS" devuelve la lista completa (modo consulta; las pantallas de conteo
// volverán a pedir un almacén concreto).
if (strtoupper($pedido) === "TODOS") {
    $_SESSION['almacen'] = $vista;
    echo json_encode(["ok" => true, "almacen" => $_SESSION['almacen']]);
    exit;
}

$permitidos = array_map("trim", explode(",", $vista));
if ($pedido === "" || !in_array($pedido, $permitidos, true)) {
    http_response_code(403);
    echo json_encode(["ok" => false, "error" => "almacen_no_permitido"]);
    exit;
}

$_SESSION['almacen'] = $pedido;
echo json_encode(["ok" => true, "almacen" => $pedido]);
