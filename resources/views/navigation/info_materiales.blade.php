<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
    
    <link rel="stylesheet" type="text/css" href="./styles/style_info.css"></link>
    <link
  href="https://fonts.googleapis.com/css?family=Rock+Salt"
  rel="stylesheet"
  type="text/css" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
</head>



<body>
<div class="contenedor">
    <div class="encabezado" >
        
       <nav class="menu_operaciones">
        <img src="images/Menu.png" alt="pass_image" class="imagenMenu" draggable="false">
        <ul class="barra_operaciones" >
            <li>
                <a href="./info_materiales.html">
                  <p>
                  Inicio
                </p>
              </a>
              </li>
            <li>
              <a href="./salidas.html">
                <p>
                Salidas
              </p>
            </a>
            </li>
            <li>
              <a href="./ajustes_inv.html">
                <p>
                Ajuste de inventario
              </p>
            </a>
            </li>
            <li>
              <a href="./entradas.html">
                <p>
                Entradas
              </p>
            </a>
            </li>
            <li>
              <a href="./graficas.html">
                <p>
                Reportes
              </p>
            </a>
            </li>
            <li id="salir_s">
              <a  onclick="salir_ventana()" class="salir">
                <p>
                Salir
              </p>
            </a>
            </li>
        </ul>
       </nav>
       <img src="images/Pass_automative.jpg" draggable="false" alt="pass_image" class="imagenPrincipal">
       <h1 class="pestaña">
        <p>Inventario disponible</p>
        </h1>
       
    </div>

    <div class="buscador">
      <div class="input_busqueda" style="margin-bottom: 0; min-height: 20px;" >
      <input type="text"id="adir_input" autocomplete="off" class="input_actualizar" placeholder="Selecc. o escriba el producto"  >
     
      <ul id="resultados" class="resultados_busqueda"></ul>
    </div>
    <div class="Total_producto" style="width: 100px; margin-top: 10px; ">
      <label class="Texto_material style_texto">Materiales T.</label>
      <div class="info_totales">
      <label class="Valor_material style_valor"></label>
    </div>
    </div>
    <div class="Total_piezas" style="width: 100px; margin-top: 10px;">
      <label class="Texto_piezas style_texto">Piezas T. </label>
      <div class="info_totales">
   
      <label class="Valor_piezas style_valor"></label>
    </div>
    </div>
    <div class="Total_valor" style="width: 100px; margin-top: 10px; ">
      <label class="Texto_valor style_texto">Valor T.</label>
      <div class="info_totales" >
        <label class="style_valor">$</label >
      <label class="Valor_valor style_valor"></label>
    </div>
  </div>
    </div >


    <div class="tabla">
  
        <table>
       
            <thead>
              <tr class="titulos_tabla" style="width: 200px">
                <th scope="col">Ubicacion</th>
                <th scope="col"style="width:400px">Descripcion</th>
                <th scope="col">Marca</th>
                <th scope="col">Modelo</th>
                <th scope="col">Tipo/refaccion</th>
                <th scope="col">Cliente</th>
                <th scope="col">Tiempo de entrega (dias)</th>
                <th scope="col">Cricticidad</th>
                <th scope="col">Stock actual</th>
                <th scope="col">Stock minimo</th>
                <th scope="col">Punto de reorden</th>
                <th scope="col">Stock optimo</th>
                <th scope="col">Stock maximo</th>
                <th scope="col">Unidad de medida</th>
                <th scope="col">Costo unitario</th>
                <th scope="col" style="width:200px">Costo Total</th>
                <th scope="col">Consumo de piezas</th>
                <th scope="col">Tiempo de consumo (dias)</th>
              </tr>
            </thead>
            <tbody class="tabla_cuerpo">
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colspan="5">Número total de piezas:</th>
                <td colspan="5"><p class="valorp"></p></td>
              </tr>
            </tfoot>
          </table>
          
    </div>   
</div>
<script src="./js/info_inv.js"></script>
</body>
</html>