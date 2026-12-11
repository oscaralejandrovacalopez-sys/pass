<?php
include "../query_general/fecha.php";

// echo json_encode("2025-02")
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["ID_ADMIN"]){
// PERIODICIDAD SEMANA ID_MAQUINA
$semana_subir=$ID_AD["semana_s"]; 
$maquina=$ID_AD["ID_MAQUINA"];   
$PERIODICIDAD_a=$ID_AD["PERIODICIDAD"]; 
$SEMANA_a=$ID_AD["SEMANA"]; 
  $trabajadores=$ID_AD["trabajadores"];
// $semana_subir=18;
// $maquina=1;
// $PERIODICIDAD_a=8;
// $SEMANA_a=19;
$query = $connection->prepare("
SELECT * FROM tb_semana_mantenimiento where PERIODO=$yearss;    
"); 

 $query->execute();
 $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
 $query = $connection->prepare("
 SELECT * from tb_usuario where ACTIVO=1 and PUESTO='$trabajadores';
 ");     
 $query->execute();
 $result_usuarios = $query->fetchAll(PDO::FETCH_ASSOC);

 $valor_contar_usuarios= count($result_usuarios);
 $contador_users=0;
 shuffle($result_usuarios);
$query = $connection->prepare("
   SELECT * from tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on 
tb_reporte_mantenimiento.ID_SEMANA=tb_semana_mantenimiento.ID_SEMANA INNER JOIN tb_maquina on tb_maquina.ID_MAQUINA=tb_reporte_mantenimiento.ID_MAQUINA WHERE
tb_reporte_mantenimiento.REPROGRAMADO=0 and SEMANA>=$semana_subir and PERIODO=$yearss  
 and tb_reporte_mantenimiento.ID_MAQUINA=$maquina ORDER by tb_semana_mantenimiento.SEMANA,tb_reporte_mantenimiento.ID_MAQUINA;
    ");     
    $query->execute();
    $result_mantenimientos = $query->fetchAll(PDO::FETCH_ASSOC);

    $query = $connection->prepare("
       UPDATE tb_maquina set PERIODICIDAD_SEM=$PERIODICIDAD_a WHERE ID_MAQUINA=$maquina;
    ");     
     $query->execute();
 
    

foreach ($result_mantenimientos as $key => $value) {
            $id_reporte_man=$value["ID_REPORTE_MANTENIMIENTO"];
            $query = $connection->prepare("
            UPDATE tb_reporte_mantenimiento SET REPROGRAMADO=1 WHERE ID_REPORTE_MANTENIMIENTO=$id_reporte_man;
        "); 
            $query->execute(); 
}

        if ($result_mantenimientos){
            $periodicidad=$PERIODICIDAD_a;
// $usuario_temp=$result_mantenimientos[0]["ID_USUARIO"];
         $periodicidad_count=$SEMANA_a-1;
            // $periodicidad_count=52-$;
        while($periodicidad_count<52){
            $usuario_temp=$result_usuarios[$contador_users]["ID_USUARIO"];
            $contador_users++;
            if($contador_users>=$valor_contar_usuarios){
                // shuffle($result_usuarios);
                    $contador_users=0;
                            }
     
        
                $fecha_temp = $result_fechas[$periodicidad_count]["ID_SEMANA"];
                $query = $connection->prepare("
                INSERT INTO tb_reporte_mantenimiento (ID_USUARIO,ID_SEMANA,ID_MAQUINA,REALIZADO) 
                VALUES($usuario_temp,$fecha_temp,$maquina,0)
            "); 
            $query->execute();
            $result_final = $query->fetchAll(PDO::FETCH_ASSOC);
                         $periodicidad_count+=$periodicidad; 
            }
            
        }

        echo json_encode(true);
    }    else{
        echo json_encode(false);
    }
    
// SELECT * from tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on 
// tb_reporte_mantenimiento.ID_SEMANA=tb_semana_mantenimiento.ID_SEMANA WHERE SEMANA>18 and PERIODO=2025 
//  and ID_MAQUINA=1 ORDER by tb_semana_mantenimiento.SEMANA,ID_MAQUINA;
?>
