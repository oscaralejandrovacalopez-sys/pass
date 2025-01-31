<?php
include "conexion.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["consulta"]){
    $query = $connection->prepare($ID_AD["consulta"]);
    $query->execute();
    $result = $query->fetch(PDO::FETCH_ASSOC);
    echo json_encode($result);
}
?>