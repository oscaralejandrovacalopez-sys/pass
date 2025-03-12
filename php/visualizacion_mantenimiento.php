<?php
include "conexion.php";
// echo json_encode("2025-02")
 $ID_AD = json_decode(file_get_contents('php://input'),true);
 if($ID_AD["ID_ADMIN"]){
    // echo json_encode($ID_AD["fechaIn"]);
    // $inicio=$ID_AD["fechaIn"];
    // $fin=$ID_AD["fechaFin"];
    $inicio="'2025-2-1'";
    // $yearss=date('Y'); 
    // $fin="'2025-3-6'";
    // $yearsanterior=$yearss-1;
    // echo json_encode($ID_AD["fechaFin"]);
    $yearss=2024;
    $query = $connection->prepare("
   SELECT tb_semana_mantenimiento.ID_SEMANA, REALIZADO,tb_usuario.NOMBRE_USUARIO,tb_usuario.ID_USUARIO,tb_maquina.ID_MAQUINA,tb_maquina.ID_MANTENIMIENTO,
   tb_maquina.ACTIVIDAD,tb_maquina.NOMBRE_EQUIPO,tb_maquina.CODIGO,tb_maquina.PERIODICIDAD_SEM,tb_semana_mantenimiento.SEMANA FROM tb_reporte_mantenimiento 
    INNER JOIN 
    tb_semana_mantenimiento ON tb_semana_mantenimiento.ID_SEMANA = tb_reporte_mantenimiento.ID_SEMANA INNER JOIN 
    tb_usuario ON tb_usuario.ID_USUARIO = tb_reporte_mantenimiento.ID_USUARIO INNER JOIN 
    tb_maquina ON tb_maquina.ID_MAQUINA = tb_reporte_mantenimiento.ID_MAQUINA WHERE tb_semana_mantenimiento.PERIODO=$yearss and tb_usuario.ACTIVO=1 and
    ( tb_usuario.PUESTO='Herramental' or tb_usuario.PUESTO='Tecnico') ORDER BY ID_MAQUINA,tb_semana_mantenimiento.SEMANA;
    "); 

    $query->execute();
    $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
    if($result_fechas){
        echo json_encode($result_fechas);
    }else{
        for ($i=1; $i <= 52; $i++) { 
            // echo "<div> $yearss</div>";
            $query = $connection->prepare("
    INSERT INTO tb_semana_mantenimiento  (SEMANA, PERIODO) values ($i,$yearss);
    "); 
    $query->execute();
     $result_proyectos = $query->fetchAll(PDO::FETCH_ASSOC);
        }

    $query = $connection->prepare("
        SELECT * FROM tb_semana_mantenimiento where PERIODO=$yearss;    
    "); 
     
         $query->execute();
         $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
    $query = $connection->prepare("  
    SELECT ID_MAQUINA, PERIODICIDAD_SEM from tb_maquina;
    "); 
    $query->execute();
    $result_maquinas = $query->fetchAll(PDO::FETCH_ASSOC);

    $query = $connection->prepare("
    SELECT * from tb_usuario where ACTIVO=1 and PUESTO='HERRAMENTAL' OR PUESTO='TECNICO';
    ");     
    $query->execute();
    $result_usuarios = $query->fetchAll(PDO::FETCH_ASSOC);

    $valor_contar_usuarios= count($result_usuarios);

    // echo json_encode($result_maquinas["PERIODICIDAD_SEM"]);
    $yearsanterior=$yearss-1;
    $contador_users=0;
    
    foreach ($result_maquinas as $key => $value) {
        $temp_maquina=$value["ID_MAQUINA"];
        $query = $connection->prepare("
        SELECT * from tb_reporte_mantenimiento INNER JOIN tb_semana_mantenimiento on tb_semana_mantenimiento.ID_SEMANA=tb_reporte_mantenimiento.ID_SEMANA where ID_MAQUINA=$temp_maquina
        AND PERIODO=$yearss ORDER by tb_semana_mantenimiento.ID_SEMANA DESC limit 1"); 
        $query->execute();
        $result_reportes = $query->fetch(PDO::FETCH_ASSOC);
        // echo json_encode($result_reportes);
        $periodicidad=$value["PERIODICIDAD_SEM"];
         $periodicidad_count=0;
        if ($result_reportes){
            $periodicidad_count=52-$result_reportes["SEMANA"];
        while($periodicidad_count<52){
            $usuario_temp=$result_usuarios[$contador_users]["ID_USUARIO"];
            $contador_users++;
            if($contador_users>=count($result_usuarios)){
                    $contador_users=0;
                            }
                $fecha_temp = $result_fechas[$periodicidad_count]["ID_SEMANA"];
                $query = $connection->prepare("
                INSERT INTO tb_reporte_mantenimiento (ID_USUARIO,ID_SEMANA,ID_MAQUINA,REALIZADO) 
                VALUES($usuario_temp,$fecha_temp,$temp_maquina,0)
            "); 
            $query->execute();
            $result_final = $query->fetchAll(PDO::FETCH_ASSOC);
                         $periodicidad_count+=$periodicidad; 
            }
        
        }else{
            if($result_usuarios){
            while($periodicidad_count<52){
            $usuario_temp=$result_usuarios[$contador_users]["ID_USUARIO"];
            $contador_users++;
                if($contador_users>=count($result_usuarios)){
                    $contador_users=0;
                }
                $fecha_temp = $result_fechas[$periodicidad_count]["ID_SEMANA"];
                $query = $connection->prepare("
                INSERT INTO tb_reporte_mantenimiento (ID_USUARIO,ID_SEMANA,ID_MAQUINA,REALIZADO) 
                VALUES($usuario_temp,$fecha_temp,$temp_maquina,0)
            "); 
            $query->execute();
            $result_final = $query->fetchAll(PDO::FETCH_ASSOC);
            $periodicidad_count+=$periodicidad; 
            }
        }
        }
        }

        $query = $connection->prepare("
        SELECT tb_semana_mantenimiento.ID_SEMANA, REALIZADO,tb_usuario.NOMBRE_USUARIO,tb_usuario.ID_USUARIO,tb_maquina.ID_MAQUINA,tb_maquina.ID_MANTENIMIENTO,
        tb_maquina.ACTIVIDAD,tb_maquina.NOMBRE_EQUIPO,tb_maquina.CODIGO,tb_maquina.PERIODICIDAD_SEM,tb_semana_mantenimiento.SEMANA FROM tb_reporte_mantenimiento 
         INNER JOIN 
         tb_semana_mantenimiento ON tb_semana_mantenimiento.ID_SEMANA = tb_reporte_mantenimiento.ID_SEMANA INNER JOIN 
         tb_usuario ON tb_usuario.ID_USUARIO = tb_reporte_mantenimiento.ID_USUARIO INNER JOIN 
         tb_maquina ON tb_maquina.ID_MAQUINA = tb_reporte_mantenimiento.ID_MAQUINA WHERE tb_semana_mantenimiento.PERIODO=$yearss and tb_usuario.ACTIVO=1 and
         ( tb_usuario.PUESTO='Herramental' or tb_usuario.PUESTO='Tecnico') ORDER BY ID_MAQUINA ,tb_semana_mantenimiento.SEMANA;
         "); 
     
         $query->execute();
         $result_fechas = $query->fetchAll(PDO::FETCH_ASSOC);
         echo json_encode($result_fechas);
    }
}else{
     echo json_encode(false);
}

// ?>