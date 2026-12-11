<?php

include "../query_general/conexion.php";

date_default_timezone_set('America/Mexico_City');

header('Content-Type: application/json; charset=utf-8');

if (
    isset($_FILES['imagen']) &&
    $_FILES['imagen']['error'] === UPLOAD_ERR_OK
) {

    $blobData = file_get_contents($_FILES['imagen']['tmp_name']);

    $actualizar_imagen = $_POST['actualizar'] ?? '';

    if (!$actualizar_imagen) {
        echo json_encode([
            "success" => false,
            "mensaje" => "No se recibió la consulta SQL."
        ]);
        exit;
    }

    try {
        $query = $connection->prepare($actualizar_imagen);

        // El marcador SQL debe ser :a
        $query->bindValue(':a', $blobData, PDO::PARAM_LOB);
        $query->execute();
        $query = $connection->prepare("SELECT TIMESTAMPDIFF(MINUTE, FECHA_INICIO, CURRENT_TIMESTAMP()) AS TIEMPO_TRANSCURRIDO FROM tb_tiempo_preventivo WHERE ID_REPORTE_MANTENIMIENTO = :id_actividad ");
        $query->bindValue(':id_actividad', $_POST['id_actividad'], PDO::PARAM_INT);
        $query->execute();
        $resultado_diferencia = $query->fetch(PDO::FETCH_ASSOC);
        $tiempo_transcurrido = $resultado_diferencia['TIEMPO_TRANSCURRIDO'] ?? 0;
        $query = $connection->prepare("UPDATE tb_reporte_mantenimiento SET REALIZADO = 1,DURACION = :tiempo_transcurrido , FECHA_REALIZACION = CURRENT_DATE(), COMENTARIOS_REPORTE = :comentarios_revision WHERE ID_REPORTE_MANTENIMIENTO = :id_actividad AND REPROGRAMADO = 0");
        $query->bindValue(':id_actividad', $_POST['id_actividad'], PDO::PARAM_INT);
        $query->bindValue(':comentarios_revision', $_POST['comentarios_revision'], PDO::PARAM_STR);
        $query->bindValue(':tiempo_transcurrido', $tiempo_transcurrido, PDO::PARAM_INT);
        $query->execute();
        echo json_encode([
            "success" => true,
            "mensaje" => "Imagen subida exitosamente."
        ]);

    } catch (PDOException $e) {

        echo json_encode([
            "success" => false,
            "mensaje" => $e->getMessage()
        ]);

    }

} else {

    echo json_encode([
        "success" => false,
        "mensaje" => "Error al subir la imagen.",
        "error" => $_FILES['imagen']['error'] ?? 'No se recibió imagen'
    ]);

}
?>