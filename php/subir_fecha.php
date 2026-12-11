<?php
 include "conexion.php";
 //Seleccionar el ultimo material

    $query = $connection->prepare("select ID_MATERIAL from tb_material WHERE MATERIAL_ACTIVO=1 order by ID_MATERIAL DESC limit 1");
    $query->execute();
    $result = $query->fetch(PDO::FETCH_ASSOC);
    // $age = array("Peter" => 35);
    // $agege=array(sizeof($result),$result);
    echo json_encode($result);
    // echo $result

?>