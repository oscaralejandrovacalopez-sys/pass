<?php
include "../query_general/conexion.php";
//  $ID_AD = json_decode(file_get_contents('php://input'),true);
// if($ID_AD["consulta"]){
   $ID_AD = json_decode(file_get_contents('php://input'),true);
    // if(true){
    //Si no hay respuesta se seleccionan los materiales junto su stock y su costo
    // $trabajadores=$ID_AD["trabajadores"];
       $trabajadores=$ID_AD["trabajadores"];
    $query = $connection->prepare("SELECT * FROM tb_nombre_proyecto");
    $query->execute();
    $result_proyectos = $query->fetchAll(PDO::FETCH_ASSOC);
    $query = $connection->prepare("SELECT * FROM tb_linea");
    $query->execute();
    $result_lineas = $query->fetchAll(PDO::FETCH_ASSOC);
    $query = $connection->prepare("SELECT * FROM tb_estacion");
    $query->execute();

    $result_estaciones = $query->fetchAll(PDO::FETCH_ASSOC);
    $query = $connection->prepare("SELECT * FROM tb_inspeccion");
    $query->execute();
    $result_inspecciones = $query->fetchAll(PDO::FETCH_ASSOC);
    $query = $connection->prepare("
    SELECT * FROM tb_usuario where tb_usuario.ACTIVO=1 and PUESTO='$trabajadores';
    ");
    $query->execute();

    $result_usuarios = $query->fetchAll(PDO::FETCH_ASSOC);
    $lista=array();
    $lista["PROYECTO"]=$result_proyectos;
    $lista["LINEA"]=$result_lineas;
    $lista["ESTACION"]=$result_estaciones;
    $lista["USUARIOS"]=$result_usuarios;
    $lista["INSPECCION"]=$result_inspecciones;
    echo json_encode($lista);
    
 
    // echo json_encode(true);
// }else{
//     echo json_encode(false);
// }

?>