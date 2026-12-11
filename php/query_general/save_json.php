<?php
// Obtener los datos JSON enviados desde el cliente
$jsonData = json_decode(file_get_contents('php://input'),true);
// Especificar la ruta donde se guardará el archivo JSON
$Datos= json_encode($jsonData["JSON_ENVIADO"]);
$nombre=$jsonData["NOMBRE_REPORTE"];
$nombre = preg_replace('/[^a-zA-Z0-9_\-]/', '', $nombre);
$filePath = "../../reportes/reportes_$nombre.json";
if (!file_exists('../../reportes')) {
    mkdir('../../reportes', 0777, true);
}
// Define el límite de archivos permitidos
$limiteArchivos = 100;
// Obtén la lista de archivos en la carpeta
// $archivos = array_diff(scandir(directory: $filePath), array('.', '..'));
$iterator = new FilesystemIterator(__DIR__."/../../reportes", FilesystemIterator::SKIP_DOTS);
// echo "There are ". iterator_count($iterator)

// Cuenta el número de archivos
// $numeroArchivos = count($archivos);
$numeroArchivos=iterator_count($iterator);

if ($numeroArchivos >= $limiteArchivos) {
  echo json_encode( "Limite de archivos alcanzado".$numeroArchivos);
} else {
    // echo $filePath;
    // echo $Datos;
    if (file_put_contents($filePath, $Datos)) {
        echo json_encode( true);
    } else {
        echo json_encode( "Datos erroneos");
    }
}
// else{
//     echo false;
// }
// Crear la carpeta 'uploads' si no existe


// echo $Datos.$filePath;
// Guardar los datos JSON en el archivo

?>
