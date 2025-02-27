<?php
include "conexion.php";
// echo json_encode("2025-02")
// $ID_AD = json_decode(file_get_contents('php://input'),true);
// if($ID_AD["ID_ADMIN"]){
    // echo json_encode($ID_AD["fechaIn"]);
    // $inicio=$ID_AD["fechaIn"];
    // $fin=$ID_AD["fechaFin"];
    $inicio="'2024-2-1'";
    $fin="'2025-3-6'";
    // echo json_encode($ID_AD["fechaFin"]);
    $query = $connection->prepare("
    SELECT CONCAT(tb_mes.YEAR,'-',tb_mes.MES) as FECHAS FROM tb_mes where str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y')>=str_to_date($inicio,'%Y-%m-%d') 
    and str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y')<=str_to_date($fin,'%Y-%m-%d')  GROUP by FECHAS ORDER BY str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y');
    "); 

    $query->execute();
    $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($result_fechas);
    $query = $connection->prepare("
    SELECT PROYECTO FROM tb_pedido_salida GROUP BY PROYECTO;
    "); 
    $query->execute();
    $result_proyectos = $query->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($result_proyectos);
    foreach($result_proyectos as $key=>$value) {
        $TEMP=$value["PROYECTO"];
        // echo $value["PROYECTO"];
        $query = $connection->prepare("
        SELECT concat(tb_mes.YEAR,'-',tb_mes.MES) as FECHA, sum(tb_pedido_salida.PRECIO_PEDIDO) as PRECIO_PEDIDO, tb_pedido_salida.PROYECTO FROM  
    tb_pedido_salida inner JOIN tb_mes ON tb_pedido_salida.ID_MES = tb_mes.ID_MES where PROYECTO='$TEMP' GROUP BY CONCAT(tb_mes.YEAR,tb_mes.MES) ORDER by PRECIO_PEDIDO DESC ;
        "); 
        $query->execute();
        $result_meses = $query->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($result_meses);
    }
    // if($result_salidas_nombres_user){
    // $fecha_temp="1900-01";
    // $usuario_temp="temp";
    // $precio_temp=0;
    // $lista=array();
    // $retornado_final=array();
    // $contador=0;
    // foreach($result_salidas_nombres_user as $key=>$value) {
    //     if($fecha_temp==$value["FECHA"]){
    //         if ($value["PRECIO_PEDIDO"]>$precio_temp){
    //             $lista["NOMBRE_USUARIO"]=$value["NOMBRE_USUARIO"];
    //             $lista["PRECIO_PEDIDO"]=$value["PRECIO_PEDIDO"];
    //             $precio_temp=$value["PRECIO_PEDIDO"];

    //         }
    //         // continue;
    //     }else{
    //         if($fecha_temp!="1900-01"){
    //             $retornado_final[$contador]=$lista;
    //             $contador++;

               
    //         }
    //         $fecha_temp=$value["FECHA"];
    //         $lista["FECHA"]=$value["FECHA"];
    //          $query = $connection->prepare("
    //     SELECT concat(tb_mes.YEAR,'-',tb_mes.MES) as FECHA, sum(tb_pedido_salida.PRECIO_PEDIDO) as PRECIO_PROYECTO, tb_pedido_salida.PROYECTO FROM  
    //     tb_pedido_salida inner JOIN tb_mes ON tb_pedido_salida.ID_MES = tb_mes.ID_MES where CONCAT(tb_mes.YEAR,'-',tb_mes.MES)='$fecha_temp' GROUP BY tb_pedido_salida.PROYECTO ORDER by PRECIO_PEDIDO ASC ;
    //     "); 
    //         $query->execute();
    //         $result_salidas_nombres_proyect = $query->fetch(PDO::FETCH_ASSOC);
    //         // echo json_encode( $result_salidas_nombres_proyect);
            
    //         // $lista[""]
    //         // echo $value["FECHA"];
    //         $lista["PROYECTO"]=$result_salidas_nombres_proyect["PROYECTO"];
    //         $lista["PRECIO_PROYECTO"]=$result_salidas_nombres_proyect["PRECIO_PROYECTO"];
    //         $lista["NOMBRE_USUARIO"]=$value["NOMBRE_USUARIO"];
    //         $lista["PRECIO_PEDIDO"]=$value["PRECIO_PEDIDO"];
    //         $precio_temp=$value["PRECIO_PEDIDO"];
           
    //     }
    //     $retornado_final[$contador]=$lista;
       
    //     // echo $value["FECHA"];
    // }
    // echo json_encode($retornado_final);
// }else{
//     echo json_encode(false);
// }
    // echo json_encode($result);
    
    // echo $ID_AD["consulta"];
    // echo json_encode(true);
// }else{
//     echo json_encode(false);
// }

?>