<?php

include "conexion.php";
include "cons.php";
// $ID_AD = json_decode(file_get_contents('php://input'),true);

// $letras=["A","B","C","D"];
// for ($i=1; $i <13 ; $i++) { 
//     for ($ii=1; $ii <5 ; $ii++) { 
//         // for ($iii=1; $iii <7 ; $iii++) { 
//             // echo $i,$letras[$ii-1],$iii;
//             // $letra= $letras[$ii-1];
//             // $query = $connection->prepare("insert into tb_ubicacion (NIVEL_ESTANTE,LETRA_ESTANTE,NUMERO_ESTANTE) values( 7,'$letra',$i) ");
//             // // $mergedArray=[];
//             // $query->execute();
//             // $row = $query->fetchAll(PDO::FETCH_ASSOC);
//         // }
//     }
// }
    $query = $conns->prepare("select * from n_1 ");
    // $mergedArray=[];
    $query->execute();
    $row = $query->fetchAll(PDO::FETCH_ASSOC);
    $datos= json_encode($row);
    $index=1000000;
    foreach($row as $key=>$value) {
        // foreach($value as $y=>$e) {
        $letra=$value["LETRA_ESTANTE"];
        $numero=$value["NUMERO_ESTANTE"];
        $nivel=$value["NIVEL_ESTANTE"];
            // echo $y;
            $query = $connection->prepare("SELECT ID_UBICACION FROM tb_ubicacion WHERE tb_ubicacion.LETRA_ESTANTE='$letra' and tb_ubicacion.NIVEL_ESTANTE=$nivel and tb_ubicacion.NUMERO_ESTANTE=$numero  ");
            // $mergedArray=[];
            $query->execute();
            $row = $query->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($row);
           
            // echo $row[0]["ID_UBICACION"];
            $valor_s=$row[0]["ID_UBICACION"];

            $query = $connection->prepare("UPDATE tb_material set ID_UBICACION=$valor_s WHERE ID_MATERIAL =$index");
            // $mergedArray=[];
            $query->execute();
            $row = $query->fetchAll(PDO::FETCH_ASSOC);
            $index++;

        }
    // }
    // echo '<pre>'; print_r($row); echo '</pre>';


//     if ($query->rowCount() > 0) {
//         //start to create my table    
//         while ($row = $query->fetchAll(PDO::FETCH_ASSOC)) {
//         //create variable, loop through and fill the table etc
//         echo '<pre>'; print_r($row); echo '</pre>';
//         $mergedArray = array_merge($mergedArray, $row);
//         }
//      }else{
//         echo "something";
//      }
//      echo '<pre>'; print_r($mergedArray); echo '</pre>';


  
// // function obtenerTablaWhere($connection,$tabla,$datos){
//     $query = $connection->prepare("SELECT * FROM tb_material");
//     $query->execute();
//     $result = $query->fetch(PDO::FETCH_ASSOC);
//     echo json_encode($result);
// }
?>


<!-- -- UPDATE tb_material tp JOIN tb_ubicacion tl on tp.ID_UBICACION= tl.ID_UBICACION set tp.ID_UBICACION=tl.ID_UBICACION WHERE tl.LETRA_ESTANTE='A' and tl.NIVEL_ESTANTE=7 and tl.NUMERO_ESTANTE=10;

UPDATE tb_material set ID_UBICACION=(SELECT ID_UBICACION FROM tb_ubicacion WHERE tb_ubicacion.LETRA_ESTANTE='A' and tb_ubicacion.NIVEL_ESTANTE=7 and tb_ubicacion.NUMERO_ESTANTE=10) WHERE ID_MATERIAL=1000002;
-- SELECT ID_UBICACION FROM tb_ubicacion WHERE tb_ubicacion.LETRA_ESTANTE='A' and tb_ubicacion.NIVEL_ESTANTE=7 and tb_ubicacion.NUMERO_ESTANTE=10; -->