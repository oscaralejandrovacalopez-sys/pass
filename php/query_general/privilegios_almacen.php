<?php
include "conexion.php";
// $ID_AD = json_decode(file_get_contents('php://input'),true);
$ID= $_SESSION['user_id'];
//Se obtienen todos los resultados de la consulta que se haya enviado
if($ID){
    $query = $connection->prepare("SELECT ALMACEN FROM tb_admin WHERE ID_ADMIN=$ID");
    $query->execute();
    $result = $query->fetch(PDO::FETCH_ASSOC);
    // $age = array("Peter" => 35);
    // $agege=array(sizeof($result),$result);
    echo json_encode($result);
}
?>