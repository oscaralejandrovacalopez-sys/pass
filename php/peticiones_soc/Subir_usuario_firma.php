<?php
include "../query_general/conexion_soc.php";
requireRole([1]);
date_default_timezone_set('America/Mexico_City');
// include "fecha.php";
// echo json_encode($_FILES);
if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {


    $blobData = file_get_contents($_FILES['imagen']['tmp_name']);
    $consulta = $_POST['consulta'] ?? '';
    $actualizar = $_POST['actualizar'] ?? '';
    $password = $_POST['password'] ?? '';
    $actualizar_imagen=$_POST['actualizar_imagen'] ?? '';
    $password_hash = password_hash($password, PASSWORD_BCRYPT);
    
    if($consulta && $password_hash){
    $query = $connection_soc->prepare($consulta);

    $query->bindParam('b',$blobData,PDO::PARAM_LOB);
     $query->bindParam('password',$password_hash,PDO::PARAM_LOB);
    // $query->execute(array("a"=>$result["ID_MES"]));
    $query->execute();
    $consula = $query->fetch(PDO::FETCH_ASSOC);
    // echo json_encode($consula);

    }
//Si recible actualizar ejecuta el query y retorna un solo valor
$result=json_encode(true);
 if ($actualizar_imagen){
$query = $connection_soc->prepare($actualizar_imagen);

    $query->bindParam('b',$blobData,PDO::PARAM_LOB);
    $query->execute();
    $consula = $query->fetch(PDO::FETCH_ASSOC);
 }
    if ($actualizar){
        $query = $connection_soc->prepare($actualizar);
        $query->execute();
        $result = $query->fetch(PDO::FETCH_ASSOC);
        // $age = array("Peter" => 35);
        // $agege=array(sizeof($result),$result);
        
        }

    echo json_encode("Imagen subida exitosamente.");
} else {
    echo json_encode("Error al subir la imagen.");
}
?>


