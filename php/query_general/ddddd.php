<?php
include "conexion.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
//Se obtienen todos los resultados de la consulta que se haya enviado
// if($ID_AD["consulta"]){
    // $query = $connection->prepare("SELECT * FROM tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on 
    //     tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA INNER JOIN tb_maquina
    //     on tb_maquina.ID_MAQUINA=tb_reporte_mantenimiento.ID_MAQUINA WHERE ID_USUARIO=8 AND REPROGRAMADO=0 AND MAQUINA_ACTIVA=1 AND SEMANA=45 AND 
    //     PERIODO=2026" );
    // $query->execute();
    // $result = $query->fetchAll(PDO::FETCH_ASSOC);
    $query=$connection->prepare("SELECT *, HEX(NOMBRE_EQUIPO) AS HEX_NOMBRE FROM tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on 
        tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA INNER JOIN tb_maquina
        on tb_maquina.ID_MAQUINA=tb_reporte_mantenimiento.ID_MAQUINA WHERE ID_USUARIO=8 AND REPROGRAMADO=0 AND MAQUINA_ACTIVA=1 AND SEMANA=45 AND 
        PERIODO=2026");
        $query->execute();
     $result = $query->fetchAll(PDO::FETCH_ASSOC);
    // $age = array("Peter" => 35);
    // $agege=array(sizeof($result),$result);
    // var_dump(bin2hex(serialize($result)));
    // echo "Prueba: Línea Automática transmisión";
    // echo json_encode($result,JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);+
//     foreach ($result as $fila) {

//     if (strpos($fila['NOMBRE_EQUIPO'], 'OPAL') !== false) {

//         echo '<pre>';

//         echo "Texto recibido:\n";
//         var_dump($fila['NOMBRE_EQUIPO']);

//         echo "\nHexadecimal:\n";
//         echo bin2hex($fila['NOMBRE_EQUIPO']);

//         echo '</pre>';
//     }
// }

// }
var_dump($result);
?>