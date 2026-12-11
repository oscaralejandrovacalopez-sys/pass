<?php
include "../query_general/fecha.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["consulta"]){
   $ID_ADMINISTRADOR=$ID_AD["ID_ADMIN"];
   $mes=date('n');
   $dia=date('j');
   $yearss=date('Y');
   //1 lunes 7 domingo
   $dia_semana=date('N');
   $fecha_pasada=$ID_AD['fecha'];
   $dato_fecha =explode("-", $fecha_pasada);

//    echo json_encode($dato_fecha);
   $curren_day=new DateTime(datetime: $fecha_pasada);
   $dia_dato=intval($dato_fecha[2]);
   $mes_dato=intval($dato_fecha[1]);
   $año_dato=intval($dato_fecha[0]);
   $dia_sem=$ID_AD['dia_sem'];
   $day_actual=new DateTime();

//    echo json_encode(value: $day_actual); 
//    echo json_encode(value: $curren_day);

   if ($mes==1){
    $mess=12;
    $yearsss=$yearss-1;
   }else{
    $mess=$mes-1;
    $yearsss=$yearss;
   }
      $sep_quoted = array_map(function($item) {
        return "'" . addslashes($item) . "'";
    }, $ID_AD["almacen"]);

    $sep_string = implode(',', $sep_quoted);
   // Se selecciona si existe algun valor con reporte
$query = $connection->prepare("SELECT ID_VALOR_MEN FROM tb_valor_men INNER JOIN tb_mes on tb_mes.ID_MES=tb_valor_men.ID_MES INNER JOIN tb_material on tb_material.ID_MATERIAL=tb_valor_men.ID_MATERIAL Where ID_ALMACEN IN ($sep_string) AND PERIODO_REALIZACION='Semanal' and mes=$mes_dato and year=$año_dato and DIA=$dia_dato and DIA_SEMANA=5"); 
$query->execute();
$respuesta = $query->fetch(PDO::FETCH_ASSOC);
// $dia_semana=date('N', strtotime("$yearss-$mes-1"));
if( !$respuesta && $dia_sem==4){
    $query = $connection->prepare("SELECT ID_MES FROM tb_mes where DIA=$dia_dato and mes=$mes_dato and year=$año_dato"); //"SELECT ID_MES from tb_mes  WHERE year=$yearss and mes=$mes and dia=$dia);");
$query->execute();
$result = $query->fetch(PDO::FETCH_ASSOC);
if ($result){
    
}else{
    //Si no existe se inserta uno nuevo y se selecciona
    $query = $connection->prepare("INSERT INTO tb_mes (tb_mes.YEAR,tb_mes.MES,tb_mes.DIA, tb_mes.DIA_SEMANA) VALUES ($año_dato,$mes_dato, $dia_dato,$dia_sem)");
    $query->execute();
    $query = $connection->prepare("SELECT ID_MES FROM tb_mes where DIA=$dia_dato and mes=$mes_dato and year=$año_dato"); //"SELECT ID_MES from tb_mes  WHERE year=$yearss and mes=$mes and dia=$dia);");
$query->execute();
$result = $query->fetch(PDO::FETCH_ASSOC);

}
    // if(true){
    //Si no hay respuesta se seleccionan los materiales junto su stock y su costo
    $query = $connection->prepare("SELECT ID_MATERIAL,STOCK_ACTUAL,COSTO_UNITARIO FROM tb_material WHERE MATERIAL_ACTIVO=1 AND ID_ALMACEN IN ($sep_string) ORDER BY ID_MATERIAL");
    $query->execute();
    $result_material = $query->fetchAll(PDO::FETCH_ASSOC);

    $lista=array();
    //Por cada material se guaran sus datos
    foreach($result_material as $key=>$value) {
        $array_valor["ID_MATERIAL"]=$value["ID_MATERIAL"] ;
        $array_valor["ID_MES"]=$result["ID_MES"];
        // $array_valor["ID_ADMIN"]=$ID_AD["user_id"];
        $array_valor["VALOR_TOTAL"]=$value["STOCK_ACTUAL"]*$value["COSTO_UNITARIO"] ;
        $array_valor["NUMERO_PIEZAS"]=$value["STOCK_ACTUAL"];
        $valorid=$value["ID_MATERIAL"];
        //Se seleccionan los valores sumados de todas las entradas del mes,
        $query = $connection->prepare("
        SELECT  SUM(UNIDADES_NUEVAS) AS UNIDADES_NUEVAS,SUM(VALOR_UNITARIO_ENTRADA) AS VALOR_UNITARIO_ENTRADA FROM tb_pedido_entrada INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_entrada.ID_MES WHERE ID_MATERIAL=$valorid AND STR_TO_DATE(CONCAT(tb_mes.DIA, '-', tb_mes.MES, '-', tb_mes.YEAR), '%d-%m-%Y')
    BETWEEN DATE_SUB(STR_TO_DATE('$dia_dato-$mes_dato-$año_dato', '%d-%m-%Y'), INTERVAL 7 DAY)
     AND DATE_SUB(STR_TO_DATE('$dia_dato-$mes_dato-$año_dato', '%d-%m-%Y'), INTERVAL 1 DAY);");
    $query->execute();
    $pedidos_entrada = $query->fetch(PDO::FETCH_ASSOC);



     $query = $connection->prepare("
        SELECT  SUM(UNIDADES_NUEVAS) AS UNIDADES_NUEVAS,SUM(VALOR_UNITARIO_ENTRADA) AS VALOR_UNITARIO_ENTRADA FROM tb_pedido_entrada INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_entrada.ID_MES WHERE ID_MATERIAL=$valorid AND STR_TO_DATE(CONCAT(tb_mes.DIA, '-', tb_mes.MES, '-', tb_mes.YEAR), '%d-%m-%Y')
    BETWEEN STR_TO_DATE('$dia_dato-$mes_dato-$año_dato', '%d-%m-%Y')
     AND STR_TO_DATE('$dia-$mes-$yearss', '%d-%m-%Y');");
    $query->execute();
    $entrada_restar = $query->fetch(PDO::FETCH_ASSOC);
       $query = $connection->prepare("
         SELECT SUM(CANTIDAD_SOLICITADA) AS CANTIDAD_SOLICITADA,SUM(PRECIO_PEDIDO) AS PRECIO_PEDIDO FROM tb_pedido_salida INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_salida.ID_MES WHERE ID_MATERIAL=$valorid AND STR_TO_DATE(CONCAT(tb_mes.DIA, '-', tb_mes.MES, '-', tb_mes.YEAR), '%d-%m-%Y')
    BETWEEN STR_TO_DATE('$dia_dato-$mes_dato-$año_dato', '%d-%m-%Y')
     AND STR_TO_DATE('$dia-$mes-$yearss', '%d-%m-%Y');
     ");
        $query->execute();
        $sumar_salida = $query->fetch(PDO::FETCH_ASSOC);
    
    //     $sumar_salida = $query->fetch(PDO::FETCH_ASSOC);

//Se agregan los valores al array
        $array_valor["PIEZAS_T_ENTRADA"]=$pedidos_entrada["UNIDADES_NUEVAS"];
        $array_valor["VALOR_T_ENTRADA"]=$pedidos_entrada["VALOR_UNITARIO_ENTRADA"];
         //Se seleccionan los valores sumados de todas las salidas del mes
        $query = $connection->prepare("
         SELECT SUM(CANTIDAD_SOLICITADA) AS CANTIDAD_SOLICITADA,SUM(PRECIO_PEDIDO) AS PRECIO_PEDIDO FROM tb_pedido_salida INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_salida.ID_MES WHERE ID_MATERIAL=$valorid AND STR_TO_DATE(CONCAT(tb_mes.DIA, '-', tb_mes.MES, '-', tb_mes.YEAR), '%d-%m-%Y')
    BETWEEN DATE_SUB(STR_TO_DATE('$dia_dato-$mes_dato-$año_dato', '%d-%m-%Y'), INTERVAL 7 DAY)
      AND DATE_SUB(STR_TO_DATE('$dia_dato-$mes_dato-$año_dato', '%d-%m-%Y'), INTERVAL 1 DAY);
     ");
        $query->execute();
        $pedidos_entrada = $query->fetch(PDO::FETCH_ASSOC);

   //Se agregan los valores de la salida
            $array_valor["PIEZAS_T_SALIDA"]=$pedidos_entrada["CANTIDAD_SOLICITADA"];
            $array_valor["VALOR_T_SALIDA"]=$pedidos_entrada["PRECIO_PEDIDO"];
       
        $stock_real=$value["STOCK_ACTUAL"]-(($entrada_restar["UNIDADES_NUEVAS"])?$entrada_restar["UNIDADES_NUEVAS"]:0)+(($sumar_salida["CANTIDAD_SOLICITADA"])?$sumar_salida["CANTIDAD_SOLICITADA"]:0);
        $valor_total_real=$value["STOCK_ACTUAL"]*$value["COSTO_UNITARIO"];
        $valor_total_real=$valor_total_real-(($entrada_restar["VALOR_UNITARIO_ENTRADA"])? $entrada_restar["VALOR_UNITARIO_ENTRADA"]:0)+(($sumar_salida["PRECIO_PEDIDO"])?$sumar_salida["PRECIO_PEDIDO"]:0);
        $array_valor["VALOR_TOTAL"]=$valor_total_real;
        $array_valor["NUMERO_PIEZAS"]=$stock_real;
        // $array_valor["VALOR_TOTAL"]=$value["STOCK_ACTUAL"]*$value["COSTO_UNITARIO"] ;
        // $array_valor["NUMERO_PIEZAS"]=$value["STOCK_ACTUAL"];
        $lista[$key]=$array_valor;
    }
    // echo $lista[0]["ID_MATERIAL"];
    $longitud = count(value: $lista);
    //Por cada material se seleccionan sus datos y se insertan en la tabla del valor mensual
    for ($i=0; $i < $longitud; $i++) { 
        $ID_MATERIAL=$lista[$i]["ID_MATERIAL"]; 
    $ID_MES=($lista[$i]["ID_MES"])? $lista[$i]["ID_MES"] : 0;
    $NUMERO_PIEZAS=($lista[$i]["NUMERO_PIEZAS"])? $lista[$i]["NUMERO_PIEZAS"]: 0;
    $VALOR_TOTAL=($lista[$i]["VALOR_TOTAL"])? $lista[$i]["VALOR_TOTAL"]: 0;
    $PIEZAS_T_ENTRADA=($lista[$i]["PIEZAS_T_ENTRADA"])? $lista[$i]["PIEZAS_T_ENTRADA"]: 0;
    $PIEZAS_T_SALIDA=($lista[$i]["PIEZAS_T_SALIDA"])? $lista[$i]["PIEZAS_T_SALIDA"]: 0;
    $VALOR_T_ENTRADA=($lista[$i]["VALOR_T_ENTRADA"])? $lista[$i]["VALOR_T_ENTRADA"]: 0;
    $VALOR_T_SALIDA=($lista[$i]["VALOR_T_SALIDA"])? $lista[$i]["VALOR_T_SALIDA"]: 0;
    $query = $connection->prepare("INSERT INTO tb_valor_men( ID_ADMIN, ID_MATERIAL, ID_MES, NUMERO_PIEZAS, VALOR_TOTAL, PIEZAS_T_ENTRADA, PIEZAS_T_SALIDA, VALOR_T_ENTRADA, VALOR_T_SALIDA,PERIODO_REALIZACION) VALUES ($ID_ADMINISTRADOR, $ID_MATERIAL, $ID_MES, $NUMERO_PIEZAS, $VALOR_TOTAL,$PIEZAS_T_ENTRADA,$PIEZAS_T_SALIDA, $VALOR_T_ENTRADA, $VALOR_T_SALIDA,'Semanal')");
    $query->execute();
    $pedidos_entrada = $query->fetch(PDO::FETCH_ASSOC);
    }
 
    echo json_encode(true);
}else{
    echo json_encode(false);
}
}
?>