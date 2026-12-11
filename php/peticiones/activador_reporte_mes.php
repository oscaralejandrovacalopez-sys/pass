<?php
include "../query_general/fecha.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["consulta"]){
    $material_mod=$ID_AD["consulta"];
   $ID_ADMINISTRADOR=$ID_AD["ID_ADMIN"];
   $mes=date('n');
   $dia=date('j');
   $yearss=date('Y');
   //1 lunes 7 domingo
   $dia_semana=date('N');
   if ($mes==1){
    $mess=12;
    $yearsss=$yearss-1;
   }else{
    $mess=$mes-1;
    $yearsss=$yearss;
   }
   // Se selecciona si existe algun valor con reporte
$query = $connection->prepare("SELECT ID_VALOR_MEN FROM tb_valor_men INNER JOIN tb_mes on tb_mes.ID_MES=tb_valor_men.ID_MES INNER JOIN tb_material on tb_material.ID_MATERIAL=tb_valor_men.ID_MATERIAL Where mes=$mess and year=$yearsss and tb_valor_men.ID_MATERIAL=$material_mod and STOCK_ACTUAL=0 and NUMERO_PIEZAS=0"); 
$query->execute();
$respuesta = $query->fetch(PDO::FETCH_ASSOC);
$dia_semana=date('N', strtotime("$yearsss-$mess-1"));
if(!$respuesta){
    echo json_encode(false);
}else
{
    echo json_encode(true);
}
}else{
    echo json_encode(false);
}

?>