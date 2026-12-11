<?php
include "../php/query_general/conexion.php";
if(isset($_GET['id'])){
    $id_actividad = $_GET['id'];
    // echo isset($_GET['data_pass']);
    if(isset($_GET['data_pass']) &&  ($_GET['data_pass']-76)/$id_actividad == $_SESSION['id_nomina']){
        $ID_AD = $_GET['data_pass'];
    } else {
        // Manejar el caso en que no se proporciona data_pass
        echo "Error: datos no encontrados";
        exit;
    }

    // $ID_AD = $_GET['data_pass'];
    $id_usuario= $_SESSION['id_nomina'];
    // echo $id_actividad;
} else {
    // Manejar el caso en que no se proporciona un ID de actividad
    echo "No se proporcionó un ID de actividad.";
    exit;
}
$query = $connection->prepare(" SELECT * from tb_usuario WHERE ID_USUARIO=$id_usuario");
    $query->execute();
    $usuario_correcto=$query->fetchAll(PDO::FETCH_ASSOC);

if(isset($usuario_correcto) && count($usuario_correcto) > 0 && $usuario_correcto[0]['NIVEL_PRIVILEGIO_USER']<=2){
    // Usuario encontrado, puedes continuar con la lógica
} else {
    // Usuario no encontrado, manejar el error
    echo "Usuario no encontrado.";
    exit;

}
// // $ID_AD = json_decode(file_get_contents('php://input'),true);
// if($ID_AD["consulta"]){
    $query = $connection->prepare(" SELECT tb_maquina.*,ID_ACTIVIDAD,tb_actividades.ID_MAQUINA,tb_pasos_actividades.ID_PASOS_ACTIVIDADES,PASOS,N_PASO,
  tb_inspeccion.NOMBRE_INSPECCION,tb_pasos_actividades.ID_INSPECCION FROM tb_actividades INNER JOIN tb_pasos_actividades 
  ON tb_actividades.ID_PASOS_ACTIVIDADES= tb_pasos_actividades.ID_PASOS_ACTIVIDADES INNER JOIN tb_inspeccion ON 
  tb_inspeccion.ID_INSPECCION= tb_pasos_actividades.ID_INSPECCION INNER JOIN tb_maquina ON 
  tb_maquina.ID_MAQUINA = tb_actividades.ID_MAQUINA INNER JOIN tb_reporte_mantenimiento ON 
  tb_reporte_mantenimiento.ID_MAQUINA=tb_actividades.ID_MAQUINA WHERE ID_REPORTE_MANTENIMIENTO=$id_actividad
 AND tb_reporte_mantenimiento.REPROGRAMADO=0 GROUP BY tb_actividades.ID_MAQUINA,ID_ACTIVIDAD ORDER BY tb_actividades.ID_MAQUINA,ID_ACTIVIDAD;");
    $query->execute();
    $resultado_pasos = $query->fetchAll(PDO::FETCH_ASSOC);
     $query = $connection->prepare(" SELECT DATOS_INPUTS from tb_tiempo_preventivo WHERE REVISADO=0 AND 
   ID_REPORTE_MANTENIMIENTO=$id_actividad ");
    $query->execute();
    $resultado_respuestas = $query->fetchAll(PDO::FETCH_ASSOC);
    $data_inputs = json_decode($resultado_respuestas[0]['DATOS_INPUTS'], true);

// $inputs = json_decode($data["DATOS_INPUTS"], true);
    // echo json_encode($data_inputs);
    // echo json_encode(array("respuestas" => $resultado_respuestas));
    if($resultado_pasos){
        // echo json_encode($resultado_pasos);
    } else {
        echo json_encode(array("error" => "No se encontraron resultados."));
        exit;
    }
    // $age = array("Peter" => 35);
    // $agege=array(sizeof($result),$result);
    // echo json_encode($result);
// }
?>
   

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <link rel="icon" href="../images/icon.webp">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="../styles/bootstrap_5_3_7/bootstrap.min.css">
    <link rel="stylesheet" href="../styles/preventivos/style_principal_prev.css">
    <link rel="stylesheet" href="../styles/preventivos/style_prev_info.css">
    <link rel="stylesheet" href="../styles/preventivos/style_firmar_prev.css">

    <script src="../js/exceljs_library.js"></script>


<title>SIAM</title>

</head>  
<body class="body_hidden">
<div class="contenedor">
  <div class="modal fade" id="Entrada_form" role="dialog" tabindex="-1" aria-hidden="true">
    <div class="dialogo_añadir modal-dialog">
      <div class="modal-content">     
        <div class="modal-header header_modal_aceptar p-3 mb-2 text-white">
          <h2 class="titulo_form">Formulario para actualizar material </h2>
        </div>
        <div class="user_salida_d modal-body ">
          <div class="Material_formulario mb-2" style=" margin: 0px 10px;" >
            <div class="Descripcion" style="margin-bottom: 0px;">
              <label class="form-label">Descripcion: </label>
              <input type="text" placeholder="Descripcion de el material" class="Input_fomulario form-control" required>
            </div>
            <div class="Marca mb-2" style="margin-bottom: 0px;">
                <label class="form-label">Marca: </label>
              <input type="text" placeholder="Marca de el material" class="Input_fomulario form-control" required>
            </div>    
                <div class="Modelo mb-2" style="margin-bottom: 0px;">
                    <label class="form-label">Modelo: </label>
                    <input type="text" placeholder="Modelo de el material" class="Input_fomulario form-control" required>
                  </div>
                   <div class="Sobrenombre mb-2" style="margin-bottom: 0px;">
                    <label class="form-label">Sobrenombre: </label>
                    <input type="text" placeholder="Sobrenombre de el material" class="Input_fomulario form-control" required>
                  </div>
                  <div class="Tipo_refaccion mb-2">
                    <label class="form-label">Tipo de material: </label>
                    <div class="dropdown" style="width: 100%;">
                            
                      <button id="Refaccion" class="btn btn-secondary dropdown-toggle button_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false">MECANICA</button>
                      <ul class="dropdown-menu lista_puestos p-0 select_aumentar refaccion_lista">
                        <li class="dropdown-item" >MECANICA</li>
                        <li class="dropdown-item" >EPP</li>
                        <li class="dropdown-item" >OFICINAS</li>
                        <li class="dropdown-item" >ELECTRICA</li>  
                        <li class="dropdown-item" >HIDRAULICA</li>      
                        <li class="dropdown-item" >EDIFICIOS</li>  
                        <li class="dropdown-item" >MECANICA / ELECTRICA</li>
                        <li class="dropdown-item" >S/N</li>    
                      </ul>
                    </div>
                  </div>
                  <div class="Ubicacion mb-2">
                    <label class="form-label">Ubicacion: </label>
                    <select class="Input_fomulario select_ubicacion"  placeholder="En que estante se ubica" required >
                    
                    </select>
                  </div>
                  <div class="Cliente mb-2" style="margin-bottom: 0px;">
                      <label class="form-label">Cliente: </label>
                      <input type="text" placeholder="Cliente de el material" class="Input_fomulario form-control" required>
                  </div>
                  <div class="Tiempo_entrega mb-2" style="margin-bottom: 0px;">
                    <label class="form-label">Tiempo de entrega: </label>
                    <input type="number" value="14" min="1" class="Input_fomulario form-control"  placeholder="Cuantos dias tardan en surtir material" required>
                  </div>
                  <div class="Cricticidad mb-2">
                      <label class="form-label" >Cricticidad: </label>

                      <div class="dropdown" style="width: 100%;">
                            
                        <button id="Cricticidad" class="btn btn-secondary dropdown-toggle button_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false" style="background-color: rgb(86, 255, 86);">Bajo</button>
                        <ul class="dropdown-menu lista_puestos p-0 select_aumentar cricticidad_lista">
                          <li class="dropdown-item" style="background-color: rgb(86, 255, 86);">Bajo</li>
                          <li class="dropdown-item" style="background-color: rgb(255, 252, 97);">Medio</li>  
                          <li class="dropdown-item" style="background-color: rgb(247, 107, 107);">Alto</li>      
                          
                        </ul>
                      </div>
                    </div>
                    <div class="Stock_minimo mb-2" style="margin-bottom: 0px;">
                      <label class="form-label">Stock minimo: </label>
                        <input type="number" value="1" min="0" class="Input_fomulario form-control"  placeholder="Stock minimo" required>
                      </div>
                      <div class="Punto_reorden mb-2" style="margin-bottom: 0px;">
                        <label class="form-label">Punto de reorden: </label>
                        <input type="number" value="1" min="0" class="Input_fomulario form-control"  placeholder="Punto de reorden" required>
                      </div>
                      <div class="Stock_optimo mb-2" style="margin-bottom: 0px;">
                        <label class="form-label">Stock optimo: </label>
                        <input type="number" value="1" min="0" class="Input_fomulario form-control"  placeholder="Stock optimo" required>
                    </div>
                      <div class="Stock_maximo mb-2" style="margin-bottom: 0px;">
                        <label class="form-label">Stock maximo: </label>
                          <input type="number" value="1" min="0" class="Input_fomulario form-control"  placeholder="Stock maximo" required>
                    </div>
                    <div class="Tipo_unidad mb-2">
                      <label class="form-label">Tipo de unidad: </label>

                      <div class="dropdown" style="width: 100%;">
                            
                        <button id="Unidad" class="btn btn-secondary dropdown-toggle button_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false">Piezas</button>
                        <ul class="dropdown-menu lista_puestos p-0 select_aumentar unidad_lista">
                          <li class="dropdown-item" >Piezas</li>
                          <li class="dropdown-item" >Litros</li>  
                          <li class="dropdown-item" >Metros</li>   
                          <li class="dropdown-item" >Kilogramos</li>  
                           <li class="dropdown-item" >Paquete</li>  
                           <li class="dropdown-item" >Bolsa</li>
                           <li class="dropdown-item" >Caja</li>     
                        </ul>
                      </div>
                    </div>
                    <div class="Costo_unitario mb-2" style="margin-bottom: 0px;">
                        <label class="form-label">Costo unitario: </label>
                        <input type="number" value="1" min="0" class="Input_fomulario form-control"  placeholder="Costo unitario del material" required>
                    </div>
                    <div class="Consumo_mes mb-2" style="margin-bottom: 0px;">
                      <label class="form-label">Consumo: </label>
                      <input type="number" value="1" min="0" class="Input_fomulario form-control"  placeholder="Consumo por mes" required>
                    </div>
                    <div class="Tiempo_consumo mb-2" style="margin-bottom: 0px;">
                      <label class="form-label">Tiempo de consumo (dias): </label>
                      <input type="number" value="0" min="0" class="Input_fomulario form-control"  placeholder="Tiempo del consumo" required>
                    </div>
                    <div class="Almacen_propietario mb-2" style="margin-bottom: 0px;">
                      <label class="form-label">Almacen en el que se guarda: </label>
                      <button class="btn btn-secondary dropdown-toggle button_drop_almacen button_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false"></button>
                          <ul class="dropdown-menu lista_drop_almacen p-0">
                       </ul>
                    </div>

                    <div class="consumibles mb-2" style="margin-bottom: 0px;">
                      <label class="form-label" >Consumibles/Refacciones: </label>
                        <button id="consumibles" class="btn btn-secondary dropdown-toggle button_drop_cons button_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false">CONSUMIBLE</button>
                        <ul class="dropdown-menu lista_puestos p-0 select_aumentar consumibles_lista">
                          <li class="dropdown-item">CONSUMIBLE</li>
                          <li class="dropdown-item" >REFACCION</li>  
                        </ul>
                      </div>
                      <div class="RFQ mb-2" style="margin-bottom: 0px;">
                <label class="form-label">RFQ: </label>
              <input type="text" placeholder="RFQ del material generado" class="Input_fomulario form-control" required>
                      </div> 
                      <div class="modificacion_tiempo mb-2" style="margin-bottom: 0px;">
                      <label class="form-label" >Calculo automatico de stocks (tiempo): </label>
                        <button id="modificacion_tiempo" class="btn btn-secondary dropdown-toggle button_actu_stock button_puesto" type="button" data-bs-toggle="dropdown" aria-expanded="false">Activado</button>
                        <ul class="dropdown-menu lista_puestos p-0 select_aumentar calculo_stocks">
                          <li class="dropdown-item">Activado</li>
                          <li class="dropdown-item">Desactivado</li>  
                        </ul>
                      </div>
                    <!-- </div> -->
                  </div>
                  
                  <menu class="button_nuevo" style="padding-left: 20px;">
                    <button id="cancel_nuevo" class="btn btn-default"  type="reset" data-bs-dismiss="modal">Cancel</button>
                    <button id="anadir_nuevo"type="btn btn-default" data-bs-dismiss="modal">Añadir</button>
                  </menu>
                </div>
              </div>
    </div>
  </div>
    <menu-personalizado></menu-personalizado>
    <div class="contenedor_titulo">
            <div class="form_titulo">
                <h5 class="display-5">Preventivos por persona</h5>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-hammer tamaño_img_icon" viewBox="0 0 16 16">
                    <path d="M9.972 2.508a.5.5 0 0 0-.16-.556l-.178-.129a5 5 0 0 0-2.076-.783C6.215.862 4.504 1.229 2.84 3.133H1.786a.5.5 0 0 0-.354.147L.146 4.567a.5.5 0 0 0 0 .706l2.571 2.579a.5.5 0 0 0 .708 0l1.286-1.29a.5.5 0 0 0 .146-.353V5.57l8.387 8.873A.5.5 0 0 0 14 14.5l1.5-1.5a.5.5 0 0 0 .017-.689l-9.129-8.63c.747-.456 1.772-.839 3.112-.839a.5.5 0 0 0 .472-.334"/>
                </svg>
            </div>
        </div>
  <div class="Tareas">
    <div class="tabla" id="<?php echo $id_actividad;?>">
        <table>
            <thead>
              <tr class="titulos_tabla" style="width: 200px">
                <th scope="col" rowspan="2">Inspeccion</th>
                <th scope="col" rowspan="2" style="width:250px;  left: 0;
                z-index: 0;
                flex-shrink: 0;
                position: -webkit-sticky;
                position: sticky;">Descripcion / paso del proceso</th>
                <th scope="col" colspan="2" >Condiciones</th>
                <th scope="col" colspan="2" >Material, Refacciones y/o Herramienta</th>

              </tr>
              <tr class="titulos_tabla_secondary" style="width: 200px">
                <th scope="col">OK, si el equipo funciona correctamente</th>
                <th scope="col">NOK, si se encuentra anomalia en funcionamiento</th>
                <th scope="col">Refaccion Necesaria y/o Herramienta</th>
                <th scope="col">Refaccion Extra</th>
              </tr>
            </thead>
            <tbody class="tabla_cuerpo">
              <?php
              $contador_check=0;
              foreach($resultado_pasos as $row) {
                $tiempo_ciclo=$row['MINUTOS_SOLUCION'];
                $contador_check++;
                $checker_result="";
                if($data_inputs["checker$contador_check"] == "ok_piece")
                  {
                $checker_result="";

                  }else{
                    $checker_result="checked";
                  }
                echo "<tr>";
                echo "<td>".$row['NOMBRE_INSPECCION']."</td>";
                echo "<td>".$row['PASOS']."</td>";
                echo "<td style='padding-right: 4.1%;
    padding-left: 4.1%;'>
    <label class='container_check'>
    <input class='ok_piece' type='checkbox' id='checker$contador_check' $checker_result disabled >
  <div class='checkmark'></div>
  </label>
                </td>";
                $checker_result=($checker_result=="checked") ? "" : "checked";
                echo "<td style='padding-right: 4.1%;
    padding-left: 4.1%;'>
    <label class='container_check'>
    <input class='nok_piece' type='checkbox' id='checker$contador_check' $checker_result disabled >
  <div class='checkmark'></div>
  </label>
                </td>";
                $texto_1=$data_inputs[($contador_check-1)*2];
                $texto_2=$data_inputs[($contador_check-1)*2+1];
                echo $contador_check;

                echo "<td><input type='text' class='refaccion_extra form-control' disabled value=$texto_1></td>";
                echo "<td><input type='text' class='refaccion_extra form-control' disabled value=$texto_2></td>";
                echo "</tr>";
              }
              ?>
              <tr><td>Comentarios:</td> 
                <td colspan="5"><textarea id="comentarios_input" class="form-control" rows="2" disabled><?php echo $data_inputs['comentarios_input']; ?></textarea></td> 
            </tr>
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Tiempo restante:</th>
                <th scope="row" class="Numero_cargados" id="<?php echo $tiempo_ciclo ?>"><div id="timer">00:00</div></th>
                <th colspan="3"></th>
                <th scope="row"><button class="btn btn-danger btn_finalizar_actividad"  data-bs-toggle="modal" data-bs-target="#form_firma">Finalizar actividad</button></th>
              </tr>
           
            </tfoot>
          </table>
          
    </div>  
  </div>
   
</div>



<!-- <div id="ayuda_dialog" class="modal fade"  role="dialog" tabindex="-1">
   <div class="modal-dialog"> -->
  <!-- <form  class="dialogo_ayuda modal-dialog"> -->
    <div class="modal fade" id="ayuda_dialog" role="dialog" tabindex="-1">
  <div class=" dialogo_ayuda modal-dialog">
    <div class="modal-content">
      <div class="modal-header p-3 mb-2 text-white">
        <h3 class="modal-title fs-5">Informacion adicional</h3>
      </div>
   <div class="user_salida_d modal-footer">

       <p>
         En este apartado se cargan todas las refacciones que hay en Stock,
         se cuentan los ítems, el número de stock total y su costo total.
       </p>
       <p>
         En color rojo están todas las refacciones por debajo del punto de
         reorden, en color azul las que están por encima del punto máximo.
       </p>
       <p>
         En el campo de búsqueda se selecciona el campo por el cual se quiera buscar y se actualiza
         la tabla según todos los elementos que coincidan con el texto que se añada en el cuadro.
       </p>
       <p>
        Ademas de otro boton que delimita el cliente por el cual se realizara la busqueda, donde se 
        tiene que guardar por su nombre o VW para volkswagen
      </p>
       <p>
        Además, en la columna final de la tabla se encuentra un botón para editar y borrar
        todos los elementos de la refacción a como sea necesario.
       </p>

     </div>
     </div>
     </div>
  <!-- </form> -->
</div> 
<div class="modal fade" id="añadirDialog" role="dialog" tabindex="-1" aria-hidden="true">
      <!-- <form method="dialog" class="dialogo_añadir">
        <div class="confirmacion_delete">
          <label>Esta accion no puede desacerse</label>
          <label>¿Esta seguro que desea continuar?</label>
        </div> -->
        <div class="dialogo_añadir modal-dialog">
          <div class="modal-content">
            
         <div class="modal-header confirmacion_delete">
          <label>Esta accion no puede desacerse</label>
          <!-- <label for="colFormLabelSm" class="row-sm-2 row-form-label row-form-label-sm">Esta accion no puede desacerse</label> -->
          <label>¿Esta seguro que desea continuar?</label>
         
        </div>
      <div class="modal-footer">
      <menu class="button_form" style="padding-left: 20px;">
        <button id="cancel_anadir" class="btn btn-default" data-bs-dismiss="modal" type="reset">Cancel</button>
        <button id="conf_Prod" class="btn btn-default" type="submit" data-bs-dismiss="modal">Eliminar material</button>
        </menu>
      </div>
      </div>
    </div>
    </div>
   <div class="modal fade" id="spinner" role="dialog" tabindex="-1" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
    <div class="modal-dialog">
        <div class='spinner_d' id="spinner_d">
  </div>

</div>
</div>
<div id="form_firma" class="modal fade" role="dialog" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
        <!-- Modal content -->
          <div class="dialogo_usuario modal-dialog">
                  <div class="modal-content">
                            <div class="user_salida_d modal-header">
                              <h3 class="titulo_form">Formulario de firma digital</h3>
                            </div>
                              <div  class="Material_formulario modal-body" style=" margin: 0px 10px;" >
                                    <div class="Nombre" style="margin-bottom: 0px;">
                                        <label>Comentarios_revision: </label>
                                        <input id="comentarios_revision" type="text" placeholder="Comentarios" class="Input_fomulario form-control" required>
                                    </div>
                                      <div class="modal-body Firma">
                                         <label>Area para firmar:</label>
                                        <canvas id="miCanvas"></canvas><br>
                                        <button id="limpiar_canva" onclick="Limpiar_canva()" type="submit"  class="btn btn-default btn-secondary">Limpiar</button>
                                      </div>
                                  
                                </div>
                          <div class="modal-footer">
                          <menu class="button_nuevo" style="padding-left: 20px;">
                             <button id="cancel_nuevo_firma" onclick="ajustarCanvas(document.querySelector('#miCanvas'))" type="reset" data-bs-dismiss="modal" class="btn btn-default">Cancel</button>
                            <button id="anadir_nuevo_firma" type="submit"  class="btn btn-default" data-bs-dismiss="modal" >Terminar actividad</button>
                          </menu>
                          </div>
                        </div>
                      </div>
        </div>
<div class="modal fade" id="modal_iniciar_actividad" role="dialog" tabindex="-1">
  <div class="dialogo_añadir modal-dialog">
    <div class="modal-content cuerpo_id_actividad">     
       <div class="user_start modal-body ">
        <label>¿Esta seguro que desea inciar la actividad?</label>
      </div>
      <menu class="button_form" style="padding-left: 20px;">
        <button id="cancel_iniciar" class="btn btn-default" data-bs-dismiss="modal" type="reset">Cancel</button>
        <button id="conf_Iniciar" class="btn btn-default" type="submit" data-bs-dismiss="modal">Iniciar actividad</button>
      </menu>
      
    </div>
  </div>
</div>
 <script src="../js/bootstrap_5_3_7_js/bootstrap.bundle.min.js"></script>
 <script src="../js/preventivos/js_modulos.js"> </script>
<script src="../js/preventivos/js_principal.js"> </script>
<script src="../js/preventivos/firmar_actividad.js"> </script>



<!-- <script src="../js/info_inv.js"></script>
<script src="../js/jquery.js"></script>

<script src="../js/bootstrap_funciones.js"></script>
<script src="../js/js_final.js"></script>
<script src="../js/covertidor_tabla_excel.js"></script> -->
</body>

<div class="container">
    <footer class="align-items-center py-3 my-4 border-top">
        <p class="text-center text-muted">
            Pass Automotive Mexico S.A de C.V @2025
        </p>
    </footer>
</div>
</html>