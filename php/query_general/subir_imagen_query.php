<?php
include "fecha.php";
// echo json_encode($_FILES);
if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
    $blobData = file_get_contents($_FILES['imagen']['tmp_name']);
    $consulta = $_POST['consulta'] ?? '';
    $actualizar = $_POST['actualizar'] ?? '';
    // echo json_encode($usuarioId);
    // Conexión a la base de datos (MySQL como ejemplo)
    // $pdo = new PDO('mysql:host=localhost;dbname=tu_base_datos', 'usuario', 'contraseña');
    // $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // // Inserta el blob en una tabla
    // $stmt = $pdo->prepare("INSERT INTO imagenes (nombre_archivo, tipo, datos) VALUES (?, ?, ?)");
    // $stmt->execute([
    //     $_FILES['imagen']['name'],
    //     $_FILES['imagen']['type'],
    //     $blobData
    // ]);

    if($consulta){
    $query = $connection->prepare($consulta);
    $query->bindParam('a',$result["ID_MES"],PDO::PARAM_INT);
    $query->bindParam('b',$blobData,PDO::PARAM_LOB);
    // $query->execute(array("a"=>$result["ID_MES"]));
    $query->execute();
    $consula = $query->fetch(PDO::FETCH_ASSOC);
    // echo json_encode($consula);

    }
//Si recible actualizar ejecuta el query y retorna un solo valor
$result=json_encode(true);
    if ($actualizar){
        $query = $connection->prepare($actualizar);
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


