<?php
include "../query_general/conexion.php";
// requireRole([1]);
date_default_timezone_set('America/Mexico_City');
// include "fecha.php";
// echo json_encode($_FILES);
if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {

    $blobData = file_get_contents($_FILES['imagen']['tmp_name']);
    $actualizar_imagen=$_POST['actualizar_imagen'] ?? '';
//Si recible actualizar ejecuta el query y retorna un solo valor
$result=json_encode(true);
 if ($actualizar_imagen){
$query = $connection->prepare($actualizar_imagen);

    $query->bindParam('b',$blobData,PDO::PARAM_LOB);
    $query->execute();
    $consula = $query->fetch(PDO::FETCH_ASSOC);
 }
    echo json_encode("Imagen subida exitosamente.");
} else {
    echo json_encode("Error al subir la imagen.");
}
?>


