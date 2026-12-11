<?php
include "../query_general/conexion.php";
// echo json_encode("2025-02")
 $ID_AD = json_decode(file_get_contents('php://input'),true);
 if($ID_AD["ID_ADMIN"]){
    // echo json_encode($ID_AD["fechaIn"]);
    $inicio=$ID_AD["fechaIn"];
    $fin=$ID_AD["fechaFin"];
    // $inicio="'2024-2-1'";
    // $fin="'2025-3-6'";
    // echo json_encode($ID_AD["fechaFin"]);

     $sep_quoted = array_map(function($item) {
        return "'" . addslashes($item) . "'";
    }, $ID_AD["almacen"]);

    $sep_string = implode(',', $sep_quoted);
    $query = $connection->prepare("
    SELECT CONCAT(tb_mes.YEAR,'-',tb_mes.MES) as FECHAS FROM tb_mes where str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y')>=str_to_date($inicio,'%Y-%m-%d') 
    and str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y')<=str_to_date($fin,'%Y-%m-%d')  GROUP by FECHAS ORDER BY str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y');
    "); 

    $query->execute();
    $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
    // echo json_encode($result_fechas);
    $query = $connection->prepare("
    SELECT PROYECTO FROM tb_pedido_salida INNER JOIN tb_material ON tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL where ID_ALMACEN IN ($sep_string)  GROUP BY PROYECTO;
    "); 
    $query->execute();
    $result_proyectos = $query->fetchAll(PDO::FETCH_ASSOC);
    // echo json_encode($result_proyectos);
    $lista_array=array();
    $lista_completa=array();
    foreach($result_fechas as $llave=>$valor) {
    $TEMP_FECHAS=$valor["FECHAS"];
    // echo json_encode($TEMP_FECHAS);
    foreach($result_proyectos as $key=>$value) {
        $TEMP=$value["PROYECTO"];
        // echo json_encode($TEMP);
        // echo $value["PROYECTO"];
        $query = $connection->prepare("
        SELECT concat(tb_mes.YEAR,'-',tb_mes.MES) as FECHA, sum(tb_pedido_salida.PRECIO_PEDIDO) as PRECIO_PEDIDO, tb_pedido_salida.PROYECTO  FROM  
    tb_pedido_salida  INNER JOIN tb_material ON tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL inner JOIN tb_mes ON tb_pedido_salida.ID_MES = tb_mes.ID_MES where PROYECTO='$TEMP' and ID_ALMACEN IN ($sep_string) and concat(tb_mes.YEAR,'-',tb_mes.MES)='$TEMP_FECHAS' ;
        "); 
        $query->execute();
        $result_meses = $query->fetch(PDO::FETCH_ASSOC);

        $lista_completa[$TEMP]=$result_meses;
    }
    $lista_array[$TEMP_FECHAS]=$lista_completa;
}
if ($lista_array){
    echo json_encode($lista_array);
}else{
    echo json_encode(false);
}

}else{
     echo json_encode(false);
}

?>