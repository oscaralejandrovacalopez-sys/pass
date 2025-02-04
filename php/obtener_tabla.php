<?php
include "conexion.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["consulta"]){
    $query = $connection->prepare($ID_AD["consulta"]);
    $query->execute();
    $result = $query->fetchAll(PDO::FETCH_ASSOC);
    // $age = array("Peter" => 35);
    // $agege=array(sizeof($result),$result);
    echo json_encode($result);
}
  
// function obtenerTablaWhere($connection,$tabla,$datos){
//     $query = $connection->prepare("SELECT * FROM tb_material");
//     $query->execute();
//     $result = $query->fetch(PDO::FETCH_ASSOC);
//     echo json_encode($result);
// }
?>