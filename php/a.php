<?php
include "conexion.php";
$ID_AD = json_decode(file_get_contents('php://input'),true);

    $query = $connection->prepare("Select * from tb_usuario");
    // $mergedArray=[];
    $query->execute();
    $row = $query->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($row);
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