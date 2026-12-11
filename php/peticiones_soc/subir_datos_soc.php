<?php
// include "conexion.php";
// include "fecha.php";
include "../query_general/conexion_sos.php";
//Doble query, si recibe el primero le agrega el ID_MES si lo ocupa
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["consulta"]){
    $query = $connection->prepare($ID_AD["consulta"]);
    $query->bindParam('a',$result["ID_MES"],PDO::PARAM_INT);
    
    // $query->execute(array("a"=>$result["ID_MES"]));
    $query->execute();
    $consula = $query->fetch(PDO::FETCH_ASSOC);
    // echo json_encode($consula);

}
//Si recible actualizar ejecuta el query y retorna un solo valor
$result=json_encode(true);
if ($ID_AD["actualizar"]){
    $query = $connection->prepare($ID_AD["actualizar"]);
    $query->execute();
    $result = $query->fetch(PDO::FETCH_ASSOC);
    // $age = array("Peter" => 35);
    // $agege=array(sizeof($result),$result);
    
    }
    echo json_encode($result);
    
?>



