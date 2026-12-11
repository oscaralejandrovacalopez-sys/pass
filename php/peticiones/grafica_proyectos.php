<?php
include "../query_general/conexion.php";
// echo json_encode("2025-02")
$ID_AD = json_decode(file_get_contents('php://input'),true);
if($ID_AD["ID_ADMIN"]){
    // echo json_encode($ID_AD["fechaIn"]);
    $inicio=$ID_AD["fechaIn"];
    $fin=$ID_AD["fechaFin"];
    // and ID_ALMACEN IN ($sep_string)

    // $separar_almacen=
    //  $inicio="'2024-2-1'";
    // $fin="'2024-3-6'";
    $query = $connection->prepare("
    SELECT CONCAT(tb_mes.YEAR,'-',tb_mes.MES) as FECHAS FROM tb_mes where str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y')>=str_to_date($inicio,'%Y-%m-%d') 
    and str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y')<=str_to_date($fin,'%Y-%m-%d')  GROUP by FECHAS ORDER BY str_to_date(concat(tb_mes.DIA,'-',tb_mes.MES,'-',tb_mes.YEAR),'%d-%m-%Y');
    "); 

    $query->execute();
    $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
    $query = $connection->prepare("
    SELECT * from tb_usuario
    "); 

    $query->execute();
    $result_nombres = $query->fetchAll(PDO::FETCH_ASSOC);
    // echo json_encode($ID_AD["fechaFin"]);
    $diccionario_todas_fechas=array();
    $sep_quoted = array_map(function($item) {
        return "'" . addslashes($item) . "'";
    }, $ID_AD["almacen"]);

    $sep_string = implode(',', $sep_quoted);




    foreach ($result_fechas as $key => $fecha){
        $pedido_temp=-1;
        $proyecto_temp=-1;
        $fecha_p=$fecha["FECHAS"];
        $lista=array();
        $lista["FECHA"]=$fecha_p;
        // $nombre_temp=$nombre["NOMBRE_USUARIO"];
        // echo $nombre_temp;

        $query = $connection->prepare("
                SELECT concat(tb_mes.YEAR,'-',tb_mes.MES) as FECHA, sum(tb_pedido_salida.PRECIO_PEDIDO) as PRECIO_PROYECTO, tb_pedido_salida.PROYECTO FROM  
        tb_pedido_salida inner JOIN tb_mes ON tb_pedido_salida.ID_MES = tb_mes.ID_MES INNER JOIN tb_material ON tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL where CONCAT(tb_mes.YEAR,'-',tb_mes.MES)='$fecha_p' and ID_ALMACEN IN ($sep_string) GROUP BY tb_pedido_salida.PROYECTO ORDER by PRECIO_PROYECTO DESC;
        "); 
           $query->execute();
           $result_salidas_nombres_proyect = $query->fetch(PDO::FETCH_ASSOC);

        foreach ($result_nombres as $key2=> $nombre){
            // $fecha_p=$fecha["FECHAS"];
            $nombre_temp=$nombre["NOMBRE_USUARIO"];
            $query = $connection->prepare("
            SELECT concat(tb_mes.YEAR,'-',tb_mes.MES) as FECHA, tb_usuario.NOMBRE_USUARIO, sum(tb_pedido_salida.PRECIO_PEDIDO) as PRECIO_PEDIDO FROM  
            tb_pedido_salida inner JOIN tb_mes ON tb_pedido_salida.ID_MES = tb_mes.ID_MES INNER JOIN 
            tb_usuario ON tb_usuario.ID_USUARIO = tb_pedido_salida.ID_USUARIO INNER JOIN tb_material ON tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL  where tb_usuario.NOMBRE_USUARIO='$nombre_temp' and ID_ALMACEN IN ($sep_string) and concat(tb_mes.YEAR,'-',tb_mes.MES)='$fecha_p';
            "); 

            $query->execute();    
            $result_salidas_nombres_user = $query->fetch(PDO::FETCH_ASSOC);
           
            
        //  echo json_encode($result_salidas_nombres_user);
            if ($result_salidas_nombres_user["NOMBRE_USUARIO"]!=null){
                //  echo json_encode($result_salidas_nombres_user);
                
            }else{
                $result_salidas_nombres_user["NOMBRE_USUARIO"]="NA";
                $result_salidas_nombres_user["FECHA"]=$fecha_p;
                $result_salidas_nombres_user["PRECIO_PEDIDO"]=0;

            }
            // 
            if ( $result_salidas_nombres_user["PRECIO_PEDIDO"]>$pedido_temp){
                $pedido_temp=$result_salidas_nombres_user["PRECIO_PEDIDO"];
                $lista["NOMBRE_USUARIO"]=$result_salidas_nombres_user["NOMBRE_USUARIO"];
                $lista["PRECIO_PEDIDO"]=$result_salidas_nombres_user["PRECIO_PEDIDO"];
                
            }
            if ($result_salidas_nombres_proyect){
            //    $proyecto_temp=$result_salidas_nombres_proyect["PRECIO_PROYECTO"];
                
            }else{
                $result_salidas_nombres_proyect["PROYECTO"]="NA";
                $result_salidas_nombres_proyect["FECHA"]=$fecha_p;
                $result_salidas_nombres_proyect["PRECIO_PROYECTO"]=0;

            }
            if ( $result_salidas_nombres_proyect["PRECIO_PROYECTO"]>$proyecto_temp){
                $lista["PROYECTO"]=$result_salidas_nombres_proyect["PROYECTO"];
                $proyecto_temp= $result_salidas_nombres_proyect["PRECIO_PROYECTO"];
                $lista["PRECIO_PROYECTO"]=$proyecto_temp;
             
            }
             $diccionario_r[$nombre_temp]=$result_salidas_nombres_user;
            
        }
       $diccionario_todas_fechas[$key]=$lista;
    }
    if($diccionario_todas_fechas){
        echo json_encode($diccionario_todas_fechas);
    }else{
        echo json_encode(false);
    }
    
}else{
    echo json_encode(false);
}

?>