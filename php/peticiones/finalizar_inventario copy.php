<?php
include "../query_general/fecha.php";
// echo json_encode("2025-02")
$ID_AD = json_decode(file_get_contents('php://input'),true);
$ALMACEN=$ID_AD["ALMACEN_DATO"];
$ID_ADMIN = $ID_AD["ID_ADMIN"];
    $query = $connection->prepare("
        SELECT ID_MATERIAL,STOCK_ACTUAL, ROUND(COSTO_UNITARIO * STOCK_ACTUAL, 2) AS TOTAL_VALOR from tb_material WHERE ID_ALMACEN=$ALMACEN AND MATERIAL_ACTIVO=1 ORDER BY ID_MATERIAL;
    "); 
// and tb_usuario.PUESTO='Tecnico' and tb_usuario.ACTIVO=1 
    $query->execute();
    $result_almacenes = $query->fetchAll(PDO::FETCH_ASSOC);
    $ID_MES=$result["ID_MES"];
foreach ($result_almacenes as $key => $value) {
    $ID_MATERIAL=$value["ID_MATERIAL"];
    $STOCK_ACTUAL=$value["STOCK_ACTUAL"];
    $TOTAL_VALOR=$value["TOTAL_VALOR"];

    $query = $connection->prepare("
    INSERT INTO tb_ajuste_mod (ID_MATERIAL,ID_ADMIN,ID_MES, MATERIAL_ANTERIOR, VALOR_ANTERIOR) 
                VALUES($ID_MATERIAL,$ID_ADMIN,$ID_MES,$STOCK_ACTUAL,$TOTAL_VALOR)
    "); 
    $query->execute();
     $result_proyectos = $query->fetchAll(PDO::FETCH_ASSOC);
        
     }
     echo json_encode(true);


 ?>