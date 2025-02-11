<?php
include "fecha.php";
   $mes=date('n');
   $dia=date('j');
   $yearss=date('Y');
   //1 lunes 7 domingo
   $dia_semana=date('N');
   $query = $connection->prepare("SELECT ID_MES FROM tb_mes where dia<=7 and mes=$mes and year=$yearss and DIA_SEMANA=1"); 
$query->execute();
$respuesta = $query->fetch(PDO::FETCH_ASSOC);
if( $respuesta){
    $id_mes=$respuesta["ID_MES"];
    // $query = $connection->prepare("SELECT ID_VALOR_MEN FROM tb_valor_men INNER JOIN tb_mes on tb_mes.ID_MES=tb_valor_men.ID_MES Where  mes=$mes and year=$yearss and DIA_SEMANA=1"); //"SELECT ID_MES from tb_mes  WHERE year=$yearss and mes=$mes and dia=$dia);");
    $query = $connection->prepare("SELECT ID_VALOR_MEN FROM tb_valor_men WHERE ID_MES=$id_mes");
    $query->execute();
    $result_rep = $query->fetch(PDO::FETCH_ASSOC);
    echo '<pre>'; print_r($result_rep); echo '</pre> HOLA';
}
// echo $result_rep;

// 
// $result_rep = $query->fetch(PDO::FETCH_ASSOC);
// if ($result_rep){
//     $respuesta=true;
// }else{
//     $respuesta=false;
// }
$result_rep=true;
?>