<?php
include "../query_general/conexion.php";

$ID_AD = json_decode(file_get_contents('php://input'),true);
   $almacen=$ID_AD["almacen"];
    $fecha=$ID_AD["fecha"];
$dias_diferencia=$ID_AD["diasDiferencia"];
// $fecha_sep= explode("-",$fecha);
// $dia_in=$fecha_sep[2];
// $mes_in=$fecha_sep[1];
// $year_in=$fecha_sep[0];
$query = $connection->prepare("
    UPDATE tb_material SET TIEMPO_CONSUMO = $dias_diferencia WHERE TIEMPO_CONSUMO_MOD=1 AND MATERIAL_ACTIVO=1 AND ID_ALMACEN = $almacen;
    ");     
    $query->execute();
$query = $connection->prepare("
    SELECT ID_MATERIAL,TIEMPO_ENTREGA,TIEMPO_CONSUMO FROM tb_material WHERE MATERIAL_ACTIVO=1 AND ID_ALMACEN = $almacen;
    ");     
    $query->execute();
    $result_material = $query->fetchAll(PDO::FETCH_ASSOC);
    $valor_contar_material= count($result_material);
    $contador_users=0;
$lista=array();
foreach ($result_material as $key => $value) {
        $material_temp=$value["ID_MATERIAL"];
        $tiempo_entrega_temp=$value["TIEMPO_ENTREGA"];
        $tiempo_consumo_temp=$value["TIEMPO_CONSUMO"];

        $contador_users++;
            $query = $connection->prepare("
               SELECT SUM(CANTIDAD_SOLICITADA) AS SUMA_CANT FROM tb_pedido_salida INNER JOIN tb_mes ON tb_mes.ID_MES= tb_pedido_salida.ID_MES
                WHERE ID_MATERIAL=$material_temp AND STR_TO_DATE(CONCAT(tb_mes.YEAR,'-',tb_mes.MES,'-',tb_mes.DIA),'%Y-%m-%d')>=STR_TO_DATE('$fecha','%Y-%m-%d');
            "); 
            $query->execute();
            $material_salidas = $query ->fetch(PDO::FETCH_ASSOC);
            $array_valor["ID_MATERIAL"]=$material_temp;
            $array_valor["SUMA_CANT"]=($material_salidas["SUMA_CANT"])? $material_salidas["SUMA_CANT"]:0;
            $valor_actu=$array_valor["SUMA_CANT"];
            //  $query = $connection->prepare("
            //    UPDATE tb_material SET STOCK_MINIMO=ROUND((($tiempo_entrega_temp/$tiempo_consumo_temp)*$valor_actu) ,0) WHERE ID_MATERIAL=$material_temp;
            //    "); 
            // $query->execute();
             $query = $connection->prepare("
                UPDATE tb_material SET PUNTO_REORDEN=ROUND(($valor_actu/2)+STOCK_MINIMO ,0) WHERE ID_MATERIAL=$material_temp;
                   "); 
            $query->execute();
             $query = $connection->prepare("
             UPDATE tb_material SET STOCK_OPTIMO=ROUND($valor_actu+STOCK_MINIMO ,0) WHERE ID_MATERIAL=$material_temp;
               "); 
            $query->execute();
             $query = $connection->prepare("
              UPDATE tb_material SET STOCK_MAXIMO=ROUND(STOCK_OPTIMO*1.2 ,0) WHERE ID_MATERIAL=$material_temp;
               "); 
            $query->execute();
            //  $material_actualizado = $query->fetch(PDO::FETCH_ASSOC);
            //  $array_valor["texto"]= "UPDATE tb_material SET STOCK_MINIMO=ROUND((($tiempo_entrega_temp/$tiempo_consumo_temp)*$valor_actu) ,0) WHERE ID_MATERIAL=$material_temp;";
            // $lista[$key]=$array_valor;
        }
echo json_encode(true);
 ?>