<?php
include "conexion.php";

//    $query = $connection->prepare("SELECT ID_MATERIAL,STOCK_ACTUAL,COSTO_UNITARIO FROM tb_material WHERE MATERIAL_ACTIVO=1 and ID_MATERIAL=1000003");
//     $query->execute();
//     $result_material = $query->fetch(PDO::FETCH_ASSOC);
//     echo json_encode($result_material);
//     $query = $connection->prepare("SELECT SUM(UNIDADES_NUEVAS) AS UNIDADES_NUEVAS,SUM(VALOR_UNITARIO_ENTRADA) AS VALOR_UNITARIO_ENTRADA FROM tb_pedido_entrada INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_entrada.ID_MES WHERE tb_mes.MES=4 and tb_mes.YEAR=2025 AND ID_MATERIAL=1000003");
//     $query->execute();
//     $entrada_restar = $query->fetch(PDO::FETCH_ASSOC);
//     echo $entrada_restar["UNIDADES_NUEVAS"];
   
// $stock_real=$result_material["STOCK_ACTUAL"]-(($entrada_restar["UNIDADES_NUEVAS"])?$entrada_restar["UNIDADES_NUEVAS"]:0);
// echo ($entrada_restar["UNIDADES_NUEVAS"])?$entrada_restar["UNIDADES_NUEVAS"]:0;
// echo $stock_real;
//         $valor_total_real=$result_material["STOCK_ACTUAL"]*$result_material["COSTO_UNITARIO"];
//         $valor_total_real=$valor_total_real-(($entrada_restar["VALOR_UNITARIO_ENTRADA"])? $entrada_restar["VALOR_UNITARIO_ENTRADA"]:0);
//         $array_valor["VALOR_TOTAL"]=$valor_total_real;
//         $array_valor["NUMERO_PIEZAS"]=$stock_real;
//         echo json_encode($array_valor);

$query = $connection->prepare("
SELECT * FROM tb_semana_mantenimiento where PERIODO=2025;    
"); 

 $query->execute();
 $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);

for ($i = 1; $i < 217; $i++)
 {
  $query = $connection->prepare("
SELECT * FROM tb_maquina where ID_MAQUINA=$i;    
"); 

 $query->execute();
 $maquinas_query=$query->fetch(PDO::FETCH_ASSOC);

    $query = $connection->prepare("
SELECT  * FROM tb_reporte_mantenimiento where ID_MAQUINA=$i order by ID_SEMANA DESC LIMIT 1;
"); 

 $query->execute();
 $maquinas_query2=$query->fetch(PDO::FETCH_ASSOC);


$semana_subir=$maquinas_query2["ID_SEMANA"]; 
$maquina=$i;   
$PERIODICIDAD_a=$maquinas_query["PERIODICIDAD_SEM"]; 
$SEMANA_a=$maquinas_query2["ID_SEMANA"];
// $semana_subir=18;
// $maquina=1;
// $PERIODICIDAD_a=8;
// $SEMANA_a=19;

 $query = $connection->prepare("
 SELECT * from tb_usuario where ACTIVO=1 and PUESTO='Tecnico';
 ");     
 $query->execute();
 $result_usuarios = $query->fetchAll(PDO::FETCH_ASSOC);

 $valor_contar_usuarios= count($result_usuarios);
 $contador_users=0;
 shuffle($result_usuarios);
$query = $connection->prepare("
   SELECT * from tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on 
tb_reporte_mantenimiento.ID_SEMANA=tb_semana_mantenimiento.ID_SEMANA INNER JOIN tb_maquina on tb_maquina.ID_MAQUINA=tb_reporte_mantenimiento.ID_MAQUINA WHERE
tb_reporte_mantenimiento.REPROGRAMADO=0 and SEMANA>=$semana_subir and PERIODO=2025  
 and tb_reporte_mantenimiento.ID_MAQUINA=$maquina ORDER by tb_semana_mantenimiento.SEMANA,tb_reporte_mantenimiento.ID_MAQUINA;
    ");     
    $query->execute();
    $result_mantenimientos = $query->fetchAll(PDO::FETCH_ASSOC);

    // $query = $connection->prepare("
    //    UPDATE tb_maquina set PERIODICIDAD_SEM=$PERIODICIDAD_a WHERE ID_MAQUINA=$maquina;
    // ");     
    //  $query->execute();
 
    

// foreach ($result_mantenimientos as $key => $value) {
//             $id_reporte_man=$value["ID_REPORTE_MANTENIMIENTO"];
//             $query = $connection->prepare("
//             UPDATE tb_reporte_mantenimiento SET REPROGRAMADO=1 WHERE ID_REPORTE_MANTENIMIENTO=$id_reporte_man;
//         "); 
//             $query->execute(); 
// }

        // if ($result_mantenimientos){
            $periodicidad=$PERIODICIDAD_a;
// $usuario_temp=$result_mantenimientos[0]["ID_USUARIO"];
            
         $periodicidad_count=$SEMANA_a-1+$periodicidad;
        //  echo $periodicidad_count;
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
    // }
        ?>