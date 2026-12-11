<?php
/**
 * Devuelve los datos de cabecera del usuario en sesión:
 * nombre, rol legible, nivel de privilegio y almacenes disponibles.
 *
 * Solo lectura. Lo consume js/js_modulos.js (componente menu-personalizado)
 * para pintar "Hola, <Nombre> [almacén] [ROL]" en la barra superior.
 */
header('Content-Type: application/json; charset=UTF-8');
include "conexion.php"; // hace session_start() y abre $connection
require_once __DIR__ . "/permisos.php";

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["error" => "sin_sesion"]);
    exit;
}

$id = (int) $_SESSION['user_id'];

$query = $connection->prepare(
    "SELECT NOMBRE_ADMIN, USUARIO_ADMIN, ALMACEN, ALMACENES_VISTA, NIVEL_PRIVILEGIO
       FROM tb_admin
      WHERE ID_ADMIN = :id
      LIMIT 1"
);
$query->bindParam(":id", $id, PDO::PARAM_INT);
$query->execute();
$fila = $query->fetch(PDO::FETCH_ASSOC);

if (!$fila) {
    http_response_code(404);
    echo json_encode(["error" => "usuario_no_encontrado"]);
    exit;
}

// Etiquetas de rol: 1 = acceso total, 2 = encargado, 3 = operador (logística).
$roles = [
    1 => "ADMINISTRADOR",
    2 => "ENCARGADO",
    3 => "OPERADOR",
];
$nivel = (int) $fila["NIVEL_PRIVILEGIO"];

// Almacenes que puede ver el usuario, con nombre.
$permitidos = array_values(array_filter(array_map("trim", explode(",", (string) $fila["ALMACENES_VISTA"]))));
$lista = [];
if (count($permitidos)) {
    $marcas = implode(",", array_fill(0, count($permitidos), "?"));
    $almacenes = $connection->prepare(
        "SELECT ID_ALMACEN, NOMBRE_ALMACEN FROM tb_almacen WHERE ID_ALMACEN IN ($marcas) ORDER BY ID_ALMACEN"
    );
    $almacenes->execute(array_map("intval", $permitidos));
    foreach ($almacenes->fetchAll(PDO::FETCH_ASSOC) as $a) {
        $lista[] = ["id" => (int) $a["ID_ALMACEN"], "nombre" => $a["NOMBRE_ALMACEN"]];
    }
}

$activo = isset($_SESSION['almacen']) ? (string) $_SESSION['almacen'] : "";

echo json_encode([
    "id"       => $id,
    "nombre"   => $fila["NOMBRE_ADMIN"],
    "usuario"  => $fila["USUARIO_ADMIN"],
    "nivel"    => $nivel,
    "rol"      => isset($roles[$nivel]) ? $roles[$nivel] : ("NIVEL " . $nivel),
    "almacen"  => $fila["ALMACEN"],
    "almacenes" => $fila["ALMACENES_VISTA"],
    "activo"   => $activo,
    "lista"    => $lista,
    // Capacidad puntual: ver el buzón completo (lista en permisos.php).
    "buzon_admin" => siam_puede($id, "buzon_admin"),
]);
