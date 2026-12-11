<?php
include "conexion.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
header("Content-Type: image/png");
if($ID_AD["consulta"]){
    $query = $connection->prepare($ID_AD["consulta"]);
    // $query = $connection->prepare("SELECT * FROM tb_pedido_salida order by ID_PEDIDO_SALIDA DESC");
    $query->execute();
    $row = $query->fetch(PDO::FETCH_ASSOC);
    if ($row) {
         $image_f="iVBORw0KGgoAAAANSUhEUgAAAAUA
    AAAFCAYAAACNbyblAAAAHElEQVQI12P4
    //8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==";
        $row['IMAGEN_SALIDA'] =($row['IMAGEN_SALIDA']=="1")? $image_f: base64_encode($row['IMAGEN_SALIDA']); //Convertir a base64
        // header('Content-Type: application/json');
        // $merge=array_merge($row["datos"],$imagen[""])
        // echo json_encode($row);
        $imgData = base64_decode($row['IMAGEN_SALIDA']);
        echo $imgData;
    }else{
       
    $image_f=base64_decode($image_f);
       echo $image_f ;
    }
}
?>