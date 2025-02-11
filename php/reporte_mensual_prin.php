<?php
include "reporte_mensual.php";
//  $ID_AD = json_decode(file_get_contents('php://input'),true);
if ($result_rep){
    $query = $connection->prepare("SELECT ID_MATERIAL,STOCK_ACTUAL,COSTO_UNITARIO FROM tb_material");
    $query->execute();
    $result_material = $query->fetchAll(PDO::FETCH_ASSOC);
    
    // $query = $connection->prepare("SELECT ID_MATERIAL,UNIDADES_NUEVAS,VALOR_UNITARIO_ENTRADA FROM tb_pedido_entrada INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_entrada.ID_MES WHERE tb_mes.MES=2 and tb_mes.YEAR=2025;");
    // $query->execute();
    // $pedidos_entrada = $query->fetchAll(PDO::FETCH_ASSOC);

    $lista=array();
    foreach($result_material as $key=>$value) {
        $array_valor["ID_MATERIAL"]=$value["ID_MATERIAL"] ;
        $array_valor["ID_MES"]=$result["ID_MES"];
        // $array_valor["ID_ADMIN"]=$ID_AD["user_id"];
        $array_valor["VALOR_TOTAL"]=$value["STOCK_ACTUAL"]*$value["COSTO_UNITARIO"] ;
        $array_valor["NUMERO_PIEZAS"]=$value["STOCK_ACTUAL"];
        $valorid=$value["ID_MATERIAL"];
        $query = $connection->prepare("SELECT SUM(UNIDADES_NUEVAS) AS UNIDADES_NUEVAS,SUM(VALOR_UNITARIO_ENTRADA) AS VALOR_UNITARIO_ENTRADA FROM tb_pedido_entrada INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_entrada.ID_MES WHERE tb_mes.MES=$mes and tb_mes.YEAR=$yearss AND ID_MATERIAL=$valorid");
    $query->execute();
    $pedidos_entrada = $query->fetch(PDO::FETCH_ASSOC);
    // foreach($pedidos_entrada as $keyy=>$valuee) {++++++++++++++
        $array_valor["PIEZAS_T_ENTRADA"]=$pedidos_entrada["UNIDADES_NUEVAS"];
        $array_valor["VALOR_T_ENTRADA"]=$pedidos_entrada["VALOR_UNITARIO_ENTRADA"];

        $query = $connection->prepare("SELECT SUM(CANTIDAD_SOLICITADA) AS CANTIDAD_SOLICITADA,SUM(PRECIO_PEDIDO) AS PRECIO_PEDIDO FROM tb_pedido_salida INNER JOIN tb_mes on tb_mes.ID_MES=tb_pedido_salida.ID_MES WHERE tb_mes.MES=$mes and tb_mes.YEAR=$yearss AND ID_MATERIAL=$valorid");
        $query->execute();
        $pedidos_entrada = $query->fetch(PDO::FETCH_ASSOC);
        // foreach($pedidos_entrada as $keyy=>$valuee) {++++++++++++++
            $array_valor["PIEZAS_T_SALIDA"]=$pedidos_entrada["CANTIDAD_SOLICITADA"];
            $array_valor["VALOR_T_SALIDA"]=$pedidos_entrada["PRECIO_PEDIDO"];
        echo $key;
       
        $lista[$key]=$array_valor;
       
    // $array_valor[""]=$value["STOCK_ACTUAL"];

        // foreach($value as $key2=>$value2){
        //     echo 'valor'.$key2.'llave'.$value2;
        //     $array_valor[$key]=;
        // }
    }
    foreach($lista as $key=>$value) {
        // echo 'indice es '.$key.' y el valor es '.$value;
        echo '<pre>'; print_r($value); echo '</pre>';
    }
}
// if($ID_AD["consulta"]){
//     $query = $connection->prepare($ID_AD["consulta"]);
//     $query->execute();
//     $result = $query->fetchAll(PDO::FETCH_ASSOC);
//     // $age = array("Peter" => 35);
//     // $agege=array(sizeof($result),$result);
//     echo json_encode($result);
// }
?>
