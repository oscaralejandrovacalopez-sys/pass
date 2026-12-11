<?php
include "../query_general/conexion.php";
//Destruir la sesion activa

// $_SESSION = array();
$ID=$_SESSION['user_id'];
 $query = $connection->prepare("SELECT ALMACENES_VISTA FROM tb_admin where ID_ADMIN=$ID");
    $query->execute();
    $result = $query->fetch(PDO::FETCH_ASSOC);
$_SESSION['almacen'] =$result["ALMACENES_VISTA"];
// echo json_encode($result);
// echo $result["ALMACENES_VISTA"];
// echo json_encode($_SESSION);
header("Location: ../../menu_principal.html");
exit;

?>