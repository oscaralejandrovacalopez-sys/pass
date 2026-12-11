<?php
include "../query_general/conexion_sos.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
//Se obtienen todos los resultados de la consulta que se haya enviado
if($ID_AD["consulta"]){
    $query = $connection_sos->prepare($ID_AD["consulta"]);
    $query->execute();
    $result = $query->fetchAll(PDO::FETCH_ASSOC);
    // $age = array("Peter" => 35);
    // $agege=array(sizeof($result),$result);
    echo json_encode($result);
}
?>