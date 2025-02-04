<?php
// include "conexion.php";
include "fecha.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["consulta"]){
    $query = $connection->prepare($ID_AD["consulta"]);
    $query->bindParam('a',$result["ID_MES"],PDO::PARAM_INT);
    // $query->execute(array("a"=>$result["ID_MES"]));
    $query->execute();
    $consula = $query->fetch(PDO::FETCH_ASSOC);
    // echo json_encode($consula);

}
if ($ID_AD["actualizar"]){
    $query = $connection->prepare($ID_AD["actualizar"]);
    $query->execute();
    $result = $query->fetch(PDO::FETCH_ASSOC);
    // $age = array("Peter" => 35);
    // $agege=array(sizeof($result),$result);
    echo json_encode($result);
    }
?>



