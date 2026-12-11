<?php
include "../query_general/fecha.php";

// echo json_encode("2025-02")
$ID_AD = json_decode(file_get_contents('php://input'),true);
   $trabajadores=$ID_AD["trabajadores"];
    $ID_MANTENIMIENTO=$ID_AD["mantenimiento_id"];
$semana_subir=$ID_AD["semana_s"]+1;
$modo=$ID_AD["modo"];
$query = $connection->prepare("
    SELECT * from tb_usuario where ACTIVO=1 and (PUESTO='$trabajadores');
    ");     
    $query->execute();
    $result_usuarios = $query->fetchAll(PDO::FETCH_ASSOC);
    $valor_contar_usuarios= count($result_usuarios);
    shuffle($result_usuarios);
    // echo json_encode($result_usuarios);
    $query = $connection->prepare("
 SELECT ID_REPORTE_MANTENIMIENTO from tb_reporte_mantenimiento INNER JOIN tb_maquina ON tb_maquina.ID_MAQUINA = tb_reporte_mantenimiento.ID_MAQUINA 
 INNER JOIN tb_semana_mantenimiento on tb_reporte_mantenimiento.ID_SEMANA=tb_semana_mantenimiento.ID_SEMANA 
 WHERE tb_reporte_mantenimiento.REPROGRAMADO=0 AND SEMANA>=$semana_subir and PERIODO=$yearss 
 AND REALIZADO=0 and ID_MANTENIMIENTO=$ID_MANTENIMIENTO ORDER by tb_semana_mantenimiento.SEMANA,tb_reporte_mantenimiento.ID_MAQUINA;
"); 

$query->execute();
$result_mantenimientos = $query->fetchAll(PDO::FETCH_ASSOC);
// echo json_encode($result_mantenimientos);
$contador_users=0;

foreach ($result_mantenimientos as $key => $value) {
    if($result_usuarios){
        if($result_mantenimientos){
                
        }
        $usuario_temp=$result_usuarios[$contador_users]["ID_USUARIO"];
        $contador_users++;
            if($contador_users>=count($result_usuarios)){
                // shuffle($result_usuarios);
                $contador_users=0;
            }
            $id_reporte_man= $value["ID_REPORTE_MANTENIMIENTO"];
            $query = $connection->prepare("
               UPDATE tb_reporte_mantenimiento SET ID_USUARIO=$usuario_temp WHERE ID_REPORTE_MANTENIMIENTO=$id_reporte_man;
            "); 
            $query->execute();
        }
}
echo json_encode(true);
 ?>