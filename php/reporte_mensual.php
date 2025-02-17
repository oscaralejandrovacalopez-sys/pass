<?php
include "fecha.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["consulta"]){
   $ID_ADMINISTRADOR=$ID_AD["ID_ADMIN"];
   $mes=date('n');
   $dia=date('j');
   $yearss=date('Y');
   //1 lunes 7 domingo
   $dia_semana=date('N');
   // Se selecciona si existe algun valor con reporte
   $query = $connection->prepare("SELECT ID_VALOR_MEN FROM tb_valor_men INNER JOIN tb_mes on tb_mes.ID_MES=tb_valor_men.ID_MES Where  mes=$mes and year=$yearss"); 
$query->execute();
$respuesta = $query->fetch(PDO::FETCH_ASSOC);
if( !$respuesta){
    // if(true){
    //Si no hay respuesta se seleccionan los materiales junto su stock y su costo
    $query = $connection->prepare("SELECT ID_MATERIAL,STOCK_ACTUAL,COSTO_UNITARIO FROM tb_material");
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
        //Se seleccionan los valores sumados de todas las entradas del mes
        $query = $connection->prepare("SELECT SUM(UNIDADES_NUEVAS) AS UNIDADES_NUEVAS,SUM(VALOR_UNITARIO_ENTRADA) AS VALOR_UNITARIO_ENTRADA FROM tb_pedido_entrada INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_entrada.ID_MES WHERE tb_mes.MES=$mes and tb_mes.YEAR=$yearss AND ID_MATERIAL=$valorid");
    $query->execute();
    $pedidos_entrada = $query->fetch(PDO::FETCH_ASSOC);
//Se agregan los valores al array
        $array_valor["PIEZAS_T_ENTRADA"]=$pedidos_entrada["UNIDADES_NUEVAS"];
        $array_valor["VALOR_T_ENTRADA"]=$pedidos_entrada["VALOR_UNITARIO_ENTRADA"];
         //Se seleccionan los valores sumados de todas las salidas del mes
        $query = $connection->prepare("SELECT SUM(CANTIDAD_SOLICITADA) AS CANTIDAD_SOLICITADA,SUM(PRECIO_PEDIDO) AS PRECIO_PEDIDO FROM tb_pedido_salida INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_salida.ID_MES WHERE tb_mes.MES=$mes and tb_mes.YEAR=$yearss AND ID_MATERIAL=$valorid");
        $query->execute();
        $pedidos_entrada = $query->fetch(PDO::FETCH_ASSOC);
   //Se agregan los valores de la salida
            $array_valor["PIEZAS_T_SALIDA"]=$pedidos_entrada["CANTIDAD_SOLICITADA"];
            $array_valor["VALOR_T_SALIDA"]=$pedidos_entrada["PRECIO_PEDIDO"];
       
        $lista[$key]=$array_valor;
       
    // $array_valor[""]=$value["STOCK_ACTUAL"];

        // foreach($value as $key2=>$value2){
        //     echo 'valor'.$key2.'llave'.$value2;
        //     $array_valor[$key]=;
        // }
    }
    // echo $lista[0]["ID_MATERIAL"];
    $longitud = count($lista);
    for ($i=0; $i < $longitud; $i++) { 
        $ID_MATERIAL=$lista[$i]["ID_MATERIAL"]; 
    $ID_MES=($lista[$i]["ID_MES"])? $lista[$i]["ID_MES"] : 0;
    $NUMERO_PIEZAS=($lista[$i]["NUMERO_PIEZAS"])? $lista[$i]["NUMERO_PIEZAS"]: 0;
    $VALOR_TOTAL=($lista[$i]["VALOR_TOTAL"])? $lista[$i]["VALOR_TOTAL"]: 0;
    $PIEZAS_T_ENTRADA=($lista[$i]["PIEZAS_T_ENTRADA"])? $lista[$i]["PIEZAS_T_ENTRADA"]: 0;
    $PIEZAS_T_SALIDA=($lista[$i]["PIEZAS_T_SALIDA"])? $lista[$i]["PIEZAS_T_SALIDA"]: 0;
    $VALOR_T_ENTRADA=($lista[$i]["VALOR_T_ENTRADA"])? $lista[$i]["VALOR_T_ENTRADA"]: 0;
    $VALOR_T_SALIDA=($lista[$i]["VALOR_T_SALIDA"])? $lista[$i]["VALOR_T_SALIDA"]: 0;
    $query = $connection->prepare("INSERT INTO tb_valor_men( ID_ADMIN, ID_MATERIAL, ID_MES, NUMERO_PIEZAS, VALOR_TOTAL, PIEZAS_T_ENTRADA, PIEZAS_T_SALIDA, VALOR_T_ENTRADA, VALOR_T_SALIDA) VALUES ($ID_ADMINISTRADOR, $ID_MATERIAL, $ID_MES, $NUMERO_PIEZAS, $VALOR_TOTAL,$PIEZAS_T_ENTRADA,$PIEZAS_T_SALIDA, $VALOR_T_ENTRADA, $VALOR_T_SALIDA)");
    $query->execute();
    $pedidos_entrada = $query->fetch(PDO::FETCH_ASSOC);
    }
   
    // echo '<pre>'; print_r($lista); echo '</pre>';
    // foreach($lista as $key=>$value) {
    //     // echo 'indice es '.$key.' y el valor es '.$value;
    //     echo '<pre>'; print_r($value); echo '</pre>';
    // }

    echo json_encode(true);
}else{
    echo json_encode(false);
}
}
?>