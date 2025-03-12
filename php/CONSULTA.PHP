<?php
include "conexion.php";

$query = $connection->prepare("
SELECT ID_UBICACION FROM tb_ubicacion INNER JOIN bd_ub.`ubicaciones_csv` where 
tb_ubicacion.NUMERO_ESTANTE=bd_ub.ubicaciones_csv.NUMERO_ESTANTE and 
tb_ubicacion.LETRA_ESTANTE=bd_ub.ubicaciones_csv.LETRA_ESTANTE and 
tb_ubicacion.NIVEL_ESTANTE=bd_ub.ubicaciones_csv.NIVEL_ESTANTE
"); 

$query->execute();
$result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
foreach ($result_fechas as $key => $value) {
    // echo $key;
    $valor =$key+1000000;
    // echo $value["ID_UBICACION"];
    $UBI=$value["ID_UBICACION"];
    $query = $connection->prepare("
    update tb_material INNER JOIN tb_ubicacion set tb_material.ID_UBICACION=$UBI WHERE tb_material.ID_MATERIAL=$valor;
"); 

$query->execute();
$result_fechas = $query->fetch(PDO::FETCH_ASSOC);
}

?>