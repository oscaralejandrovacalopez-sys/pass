<?php
include "../query_general/fecha.php";
    $mes=date('n');
   $dia=date('j');
   $yearss=date('Y');
   //1 lunes 7 domingo
   $dia_semana=date('N');
    // $ID_AD = json_decode(file_get_contents('php://input'),true);
    $ID_AD["almacen"]=[1,2];
      $fecha_pasada=$ID_AD['fecha'];
   $dato_fecha =explode("-", $fecha_pasada);
    $dia_dato=intval($dato_fecha[2]);
   $mes_dato=intval($dato_fecha[1]);
   $año_dato=intval($dato_fecha[0]);

      $sep_quoted = array_map(function($item) {
        return "'" . addslashes(string: $item) . "'";
    }, $ID_AD["almacen"]);

    $sep_string = implode(',', $sep_quoted);
$query = $connection->prepare("SELECT ID_MATERIAL,TIEMPO_CONSUMO FROM tb_material WHERE MATERIAL_ACTIVO=1 AND ID_ALMACEN IN ($sep_string) ORDER BY ID_MATERIAL");
$query->execute();
$result_material = $query->fetchAll(PDO::FETCH_ASSOC);

foreach($result_material as $key=>$value) {
    $valorid=$value["ID_MATERIAL"];
    $array_valor["ID_MATERIAL"]=$value["ID_MATERIAL"];
    $array_valor["TIEMPO_CONSUMO"]=$value["TIEMPO_CONSUMO"];
    $query = $connection->prepare("SELECT SUM(CANTIDAD_SOLICITADA) AS PIEZAS_USADAS FROM tb_pedido_salida INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_salida.ID_MES WHERE ID_MATERIAL=$valorid
    AND STR_TO_DATE(CONCAT(tb_mes.DIA, '-', tb_mes.MES, '-', tb_mes.YEAR), '%d-%m-%Y')
    BETWEEN DATE_SUB(STR_TO_DATE('$dia_dato-$mes_dato-$año_dato', '%d-%m-%Y'), INTERVAL 183 DAY)
     AND DATE_SUB(STR_TO_DATE('$dia_dato-$mes_dato-$año_dato', '%d-%m-%Y'));
    
    ");
    $query->execute();
    $pedidos_salida = $query->fetch(PDO::FETCH_ASSOC);
    echo json_encode($pedidos_salida);
}

?>