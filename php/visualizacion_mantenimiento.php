<?php
include "conexion.php";
// echo json_encode("2025-02")
//  $ID_AD = json_decode(file_get_contents('php://input'),true);
//  if($ID_AD["ID_ADMIN"]){
    // echo json_encode($ID_AD["fechaIn"]);
    // $inicio=$ID_AD["fechaIn"];
    // $fin=$ID_AD["fechaFin"];
    // $inicio="'2025-2-1'";
    $yearss=date('Y');
    $fin="'2025-3-6'";
    // echo json_encode($ID_AD["fechaFin"]);
    $query = $connection->prepare("
    SELECT * from tb_semana_mantenimiento WHERE PERIODO=$yearss;
    "); 

    $query->execute();
    $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
    // if($result_fechas){
    //     echo json_encode($result_fechas);
    // }else{
    //     for ($i=1; $i <= 52; $i++) { 
    //         // echo "<div> $yearss</div>";
    //         $query = $connection->prepare("
    // INSERT INTO tb_semana_mantenimiento  (SEMANA, PERIODO) values ($i,$yearss);
    // "); 
    // $query->execute();
    //  $result_proyectos = $query->fetchAll(PDO::FETCH_ASSOC);
    //     }
    $query = $connection->prepare("
    SELECT ID_MAQUINA, PERIODICIDAD_SEM from tb_maquina;
    "); 
    $query->execute();
    $result_maquinas = $query->fetchAll(PDO::FETCH_ASSOC);

    $query = $connection->prepare("
    SELECT * from tb_usuario where ACTIVO=1 and PUESTO='HERRAMENTAL' OR PUESTO='TECNICO';
    "); 
    $query->execute();
    $result_maquinas = $query->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($result_maquinas);
    $yearsanterior=$yearss-1;
    foreach ($result_maquinas as $key => $value) {
        $temp_maquina=$value["ID_MAQUINA"];
        // echo "
        // SELECT * from tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA where ID_MAQUINA=$temp_maquina AND PERIODO=$yearss";
        $query = $connection->prepare("
        SELECT * from tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA where ID_MAQUINA=$temp_maquina 
        AND PERIODO=$yearsanterior ORDER by tb_semana_mantenimiento.ID_SEMANA DESC limit 1"); 
        $query->execute();
        $result_reportes = $query->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($result_reportes);
        if ($result_reportes){
            echo "ADios";
        }else{
            $fecha_temp= $result_fechas[0]["ID_SEMANA"];
            $query = $connection->prepare("
            INSERT INTO tb_reporte_mantenimiento (ID_USUARIO,ID_SEMANA,ID_MAQUINA,REALIZADO) 
            VALUES($,$fecha_p,$temp_maquina,0)
        "); 
        $query->execute();
        }

        // $result_maquinas = $query->fetchAll(PDO::FETCH_ASSOC);
        // echo json_encode($result_maquinas);
        // if () {
        //     # code...
        // }
    }
    // }   
//     $query = $connection->prepare("
//     SELECT PROYECTO FROM tb_pedido_salida GROUP BY PROYECTO;
//     "); 
//     $query->execute();
//     $result_proyectos = $query->fetchAll(PDO::FETCH_ASSOC);
//     // echo json_encode($result_proyectos);
//     $lista_array=array();
//     $lista_completa=array();
//     foreach($result_fechas as $llave=>$valor) {
//     $TEMP_FECHAS=$valor["FECHAS"];
//     // echo json_encode($TEMP_FECHAS);
//     foreach($result_proyectos as $key=>$value) {
//         $TEMP=$value["PROYECTO"];
//         // echo json_encode($TEMP);
//         // echo $value["PROYECTO"];
//         $query = $connection->prepare("
//         SELECT concat(tb_mes.YEAR,'-',tb_mes.MES) as FECHA, sum(tb_pedido_salida.PRECIO_PEDIDO) as PRECIO_PEDIDO, tb_pedido_salida.PROYECTO FROM  
//     tb_pedido_salida inner JOIN tb_mes ON tb_pedido_salida.ID_MES = tb_mes.ID_MES where PROYECTO='$TEMP' and concat(tb_mes.YEAR,'-',tb_mes.MES)='$TEMP_FECHAS' ;
//         "); 
//         $query->execute();
//         $result_meses = $query->fetch(PDO::FETCH_ASSOC);

//         $lista_completa[$TEMP]=$result_meses;
//     }
//     $lista_array[$TEMP_FECHAS]=$lista_completa;
// }
// if ($lista_array){
//     echo json_encode($lista_array);
// }else{
//     echo json_encode(false);
// }

// }else{
//      echo json_encode(false);
// }

// ?>