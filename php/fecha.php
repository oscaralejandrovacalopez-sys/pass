<?php
include "../php/conexion.php";
date_default_timezone_set('America/Mexico_City');
   $mes=date('n');
   $dia=date('j');
   $yearss=date('Y');
   //1 lunes 7 domingo
   $dia_semana=date('N');
   
   
// $hoy = date("j, n, Y");
// echo $hoy;
//Seleccionar el dia que corresponda con hoy
$query = $connection->prepare("SELECT ID_MES FROM tb_mes where tb_mes.DIA=$dia and tb_mes.MES=$mes and tb_mes.YEAR=$yearss"); //"SELECT ID_MES from tb_mes  WHERE year=$yearss and mes=$mes and dia=$dia);");
$query->execute();
$result = $query->fetch(PDO::FETCH_ASSOC);
if ($result){
    
}else{
    //Si no existe se inserta uno nuevo y se selecciona
    $query = $connection->prepare("INSERT INTO tb_mes (tb_mes.YEAR,tb_mes.MES,tb_mes.DIA, tb_mes.DIA_SEMANA) VALUES ($yearss,$mes, $dia,$dia_semana)");
    $query->execute();
    $query = $connection->prepare("SELECT ID_MES FROM tb_mes where tb_mes.DIA=$dia and tb_mes.MES=$mes and tb_mes.YEAR=$yearss"); //"SELECT ID_MES from tb_mes  WHERE year=$yearss and mes=$mes and dia=$dia);");
    $query->execute();
    $result = $query->fetch(PDO::FETCH_ASSOC);

}


// INSERT IGNORE INTO tb_mes (tb_mes.YEAR,tb_mes.MES,tb_mes.DIA) VALUES (2025,2, 4) on duplicate KEY UPDATE tb_mes.DIA=  VALUES(DIA);
// if ($mes==1){
//     $mess=12;
//     $yearsss=$yearss-1;
//    }else{
//     $mess=$mes-1;
//     $yearsss=$yearss;
//    }
// echo $mess;

// echo date('N', strtotime("$yearsss-$mess-$dia"));

?>