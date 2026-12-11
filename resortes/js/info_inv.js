const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
const input_busqueda=form.querySelector(".input_actualizar");
console.log(document.documentElement.scrollHeight);
var Editado=false;
var ubicaciones_base=[]
var ubicaciones_busqueda=[];
//Declarar arrays con los datos
var id_tabla_mod=0;
var modelos=[];
var stock=[];
var sobrenombre=[];
var inventario_bases=[];
var usuarios=[];
var usuarios_base=[];
var total_piezas=0;
var total_valor=0;
var total_material=0;
var info_temp=[];
var Cricticidad=[];
var contador_objetos_select=0;
// Funcion para obtener los numeros separados por comas
// const valor_dropdown=document.querySelector(".button_drop_busq");
const dropdown_clientes=document.querySelector(".button_drop_clientes");
var lista_drop_clientes=document.querySelector(".lista_drop_clientes");
fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
         body: JSON.stringify({ consulta:`SELECT * FROM tb_clientes order by ID_CLIENTES asc
            `
            })
    }).then( data=>{
        //descerealizar la promesa
        // console.log(data)
       return data.json()
     }).then( respose=>{
        console.log(respose);
        if(respose){
         for (let index = 0; index < respose.length; index++) {
            let lista_element=document.createElement("li");
            lista_element.className="dropdown-item";
            lista_element.id=respose[index]["CODIGO"];
            lista_element.innerHTML=respose[index]["NOMBRE_CLIENTE"];
            lista_drop_clientes.append(lista_element);
            
         } 
        
      }
    }
  )
lista_drop_clientes.addEventListener("click",(event)=>{
    let valor_puesto=event.target.textContent;

    // document.getElementById("adir_input").placeholder=`Busqueda por: ${event.target.textContent}`;
    dropdown_clientes.textContent=valor_puesto
    dropdown_clientes.id=event.target.id
    Tabla_clientes()
   })

   function Tabla_clientes(){
  let results=[]
  contador_objetos_select=0;
  for (let index = 0; index < descripciones.length; index++) {
              if(dropdown_clientes.textContent=="Todos los inventarios"){
                    results.push( inventario_bases[index])
                    contador_objetos_select++;
                }else{
                  let string_clientes= inventario_bases[index]["CLIENTE"];
                  // console.log(dropdown_clientes.id)
                  if(string_clientes.toString().includes(dropdown_clientes.id)){
                    results.push(inventario_bases[index])
                       contador_objetos_select++;
                  }
                }
          }
                document.querySelector(".Numero_cargados").textContent=contador_objetos_select
    tabla.innerHTML="";
    let color_fila=true;
  if(results.length>0){
  //    ciclo para añadir a la lista el contenido
     for (let i = 0; i < results.length; i++) {
           //Inicializar la tabla
        crear_Tabla(results[i]);
    
     }
     color_fila=true;
     //Colorear tabla blanco y gris
     colorear_tabla(tabla,color_fila)
  }
        }
function separar_info(numero){
   
    let multiplo=0;
    let nueva_cadena="";
    contador=1;
    //Por cada 3 digitos en la cadena se coloca una coma 
    for (let index = numero.length; index > 0; index--) {
    
       if (multiplo==contador*3){
          contador++;
          nueva_cadena=","+nueva_cadena;
       }
       nueva_cadena=numero[index-1]+nueva_cadena;
       multiplo++;
       }
       return nueva_cadena;
 }
//calcular costo total con unidad
function calculo_total(costo,piezas){
    resultado=parseFloat(piezas)*parseFloat(costo);
return resultado.toFixed(2);
}
var valor_box_drop=document.querySelector(".refaccion_lista");
   valor_box_drop.addEventListener("click",(event)=>{
    console.log(event)
    let valor_puesto=event.target.textContent;
    document.querySelector("#Refaccion").textContent=valor_puesto
   })

var lista_drop_busq=document.querySelector(".lista_drop_busq");
   lista_drop_busq.addEventListener("click",(event)=>{
    let valor_puesto=event.target.textContent;
    document.getElementById("adir_input").placeholder=`Busqueda por: ${event.target.textContent}`;
    document.querySelector(".button_drop_busq").textContent=valor_puesto;
   })


var valor_index=0;

function cargar_datos(event){
  let valor_update=document.querySelector(".Material_formulario").children
  // document.querySelector(".l"). 
  let valor_bton=event.parentElement.parentElement.children
    console.log(event.parentElement.parentElement.children)
valor_update[0].children[1].value=valor_bton[1].textContent
valor_update[1].children[1].value=valor_bton[2].textContent
valor_update[2].children[1].value=valor_bton[3].textContent
valor_update[3].children[1].value=valor_bton[4].textContent
// console.log(valor_update[3].children[1].children[0])

valor_update[4].children[1].children[0].textContent=valor_bton[5].textContent
valor_index=valor_bton[19].id
var x = valor_update[5].children[1];
x.innerHTML="";
  var option = document.createElement("option");
  option.value = valor_bton[0].textContent;
  option.text = valor_bton[0].textContent;
  x.add(option);
  // console.log(valor_update[4].children[1].selectedOptions[0].textContent)
  for (let index = 0; index < ubicaciones_base.length; index++) {
    // console.log("hola","adios")
   
    var option = document.createElement("option");
  option.value = ubicaciones_base[index].letra;
  option.text = ubicaciones_base[index].letra;
  x.add(option);
  }

valor_update[6].children[1].value=valor_bton[6].textContent
valor_update[7].children[1].value=valor_bton[7].textContent
valor_update[8].children[1].children[0].textContent=valor_bton[8].textContent
// "background-color: rgb(86, 255, 86);">Bajo</li>
//                           <li class="dropdown-item" style="background-color: rgb(255, 252, 97);">Medio</li>  
//                           <li class="dropdown-item" style="background-color: rgb(247, 107, 107);"
// console.log(valor_bton[7].textContent)
if (valor_bton[8].textContent== "Bajo"){
  valor_update[8].children[1].children[0].style.backgroundColor="rgb(86, 255, 86)"
  
}
if (valor_bton[8].textContent== "Medio"){
valor_update[8].children[1].children[0].style.backgroundColor="rgb(255, 252, 97)"

}
if (valor_bton[8].textContent== "Alto"){
valor_update[8].children[1].children[0].style.backgroundColor="rgb(247, 107, 107)"

}
valor_update[9].children[1].value=valor_bton[10].textContent
valor_update[10].children[1].value=valor_bton[11].textContent
valor_update[11].children[1].value=valor_bton[12].textContent
valor_update[12].children[1].value=valor_bton[13].textContent
valor_update[13].children[1].children[0].textContent=valor_bton[14].textContent
let valor=valor_bton[15].textContent
console.log(valor_bton,valor_update);
console.log(parseFloat(valor.substring(1)))
valor_update[14].children[1].value=parseFloat(valor.substring(1))
valor_update[15].children[1].value=valor_bton[17].textContent
valor_update[16].children[1].value=valor_bton[18].textContent
id_tabla_mod=valor_bton[19].id
// valor_update[17].children[1].value=valor_bton[18].textContent
// console.log(`UPDATE tb_material SET DESCRIPCION_MATERIAL='${valor_update[0].children[1].value}',MARCA='${valor_update[1].children[1].value}',MODELO='${valor_update[2].children[1].value}'
//             ,TIPO_REFACCION='${valor_update[3].children[1].children[0].textContent}',ID_UBICACION=${1},CLIENTE='${valor_update[5].children[1].value}',TIEMPO_ENTREGA=${valor_update[6].children[1].value},CRICTICIDAD='${valor_update[7].children[1].children[0].textContent}'
//             ,STOCK_MINIMO=${valor_update[8].children[1].value},PUNTO_REORDEN=${valor_update[9].children[1].value},STOCK_OPTIMO=${valor_update[10].children[1].value},STOCK_MAXIMO=${valor_update[11].children[1].value}
//             ,UNIDAD_MATERIAL='${valor_update[12].children[1].children[0].textContent}',COSTO_UNITARIO=${valor_update[13].children[1].value},CONSUMO_MES=${valor_update[14].children[1].value}
//             ,TIEMPO_CONSUMO=${valor_update[15].children[1].value}
//             WHERE ID_MATERIAL=${valor_index};
//   `)
}
//Funcion agregar color a la tabla
function colorear_tabla(color_fila){
    for (let i = 0; i < tabla.children.length; i++) {
        let fila=  tabla.children[i];
        //Si true color blanco
  if (color_fila){
tabla.children[i].style.backgroundColor="#eee"
color_fila=false
  }
  //Color gris
  else{
tabla.children[i].style.backgroundColor="#9e9e9e"
color_fila=true
  }
  // funcion verificar stock
   color_aviso(fila,i)
     }
}
var selector_cricticidad=document.querySelector(".cricticidad_lista");
var selector_unidad=document.querySelector(".unidad_lista");
var updateButton_nuevo = document.getElementById("anadir_nuevo");
updateButton_nuevo.addEventListener("click", function (event) {
  let valor_update=document.querySelector(".Material_formulario").children
  // Se pierde el focus
  updateButton_nuevo.blur()
  fetch("./php/verificar_sesion.php").then(data=>{
    if (data.redirected){
       //inicio
        window.location.assign(data.url)
    }
    else
    {   
        return data.json()
    }
   
 
 }).then( async id=>{
    //insertar el material nuevo
    let valor_ubi=0;
    let fila_mod=document.querySelector(`[id='${id_tabla_mod}']`).parentElement
    for (let index = 0; index < ubicaciones_base.length; index++) {
      let comparar=ubicaciones_base[index].letra
      let comparar2=valor_update[5].children[1].selectedOptions[0].textContent
      if(comparar.toString()==comparar2.toString()){
        valor_ubi=ubicaciones_base[index].index
      }
    }

    // console.log(fila_mod.children[15].textContent.substring(1))
    let valor_inv_anterior=parseFloat(fila_mod.children[15].textContent.substring(1));
    let valor_siguiente=parseFloat(valor_update[14].children[1].value);
  if(valor_siguiente != valor_inv_anterior){
    console.log(valor_inv_anterior,valor_siguiente)
      if(valor_siguiente>valor_inv_anterior){
        let result_resta=valor_siguiente-valor_inv_anterior
        // console.log(`
        //              INSERT INTO tb_pedido_entrada( ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ, CONCEPTO) 
        //              VALUES (${id},${valor_index},:a,0.00, ((SELECT STOCK_ACTUAL FROM tb_material where ID_MATERIAL=${valor_index})*(${result_resta})),'N/A','N/A', 'Ajuste Material');
        //              `)
      await fetch("./php/subir_datos.php", {
                   method: "POST",
                   headers: {
                       'Accept': 'application/json',
                       'Content-Type': 'application/json'
                       //mandar la query con la que queremos obtener los datos de la tabla
                      },     
                    body: JSON.stringify({ ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_entrada( ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ, CONCEPTO) 
                     VALUES (${id},${valor_index},:a,0.00, ((SELECT STOCK_ACTUAL FROM tb_material where ID_MATERIAL=${valor_index})*(${result_resta})),'N/A','N/A', 'Ajuste Material');
                     `})
               }).then(data=>{
                console.log(data)
               // Recargar el modal
            // alert("Datos subidos correctamente");
            // document.querySelector(".modal-content").reset();
            // modal.style.display = "none";
            // location.reload();
            })}
          else{
            let result_resta=valor_inv_anterior-valor_siguiente 
            // console.log(`
            //          INSERT INTO tb_pedido_salida(ID_ADMIN, ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO, AREA_SOLICITANTE, LINEA, PROYECTO, CONCEPTO_SALIDA) 
            //          VALUES (${id},(SELECT ID_USUARIO FROM tb_usuario where N_NOMINA=1),${valor_index},:a,0.00,( (SELECT STOCK_ACTUAL FROM tb_material where ID_MATERIAL=${valor_index})*(${result_resta})),'AJUSTE','OTRO','AJUSTE','Ajuste Salida')
                     
                     
            //          `)
                 await fetch("./php/subir_datos.php", {
                   method: "POST",
                   headers: {
                       'Accept': 'application/json',
                       'Content-Type': 'application/json'
                       //mandar la query con la que queremos obtener los datos de la tabla
                      },     
                    body: JSON.stringify({ ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_salida(ID_ADMIN, ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO, AREA_SOLICITANTE, LINEA, PROYECTO, CONCEPTO_SALIDA) 
                     VALUES (${id},(SELECT ID_USUARIO FROM tb_usuario where N_NOMINA=1),${valor_index},:a,0.00,( (SELECT STOCK_ACTUAL FROM tb_material where ID_MATERIAL=${valor_index})*(${result_resta})),'AJUSTE','OTRO','AJUSTE','Ajuste Salida')
                     `})
           }).then(data=>{
               // Recargar el modal
              console.log(data)
            // document.querySelector(".modal-content").reset();
            // modal.style.display = "none";
            // location.reload();
          })
          }
  }
  
    
   await fetch("./php/subir_datos.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
            //mandar la query con la que queremos obtener los datos de la tabla
           },     
           body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`UPDATE tb_material SET DESCRIPCION_MATERIAL='${valor_update[0].children[1].value}',MARCA='${valor_update[1].children[1].value}',MODELO='${valor_update[2].children[1].value}'
            ,SOBRENOMBRE='${valor_update[3].children[1].value}',TIPO_REFACCION='${valor_update[4].children[1].children[0].textContent}',ID_UBICACION=${valor_ubi},CLIENTE='${valor_update[6].children[1].value}',TIEMPO_ENTREGA=${valor_update[7].children[1].value},CRICTICIDAD='${valor_update[8].children[1].children[0].textContent}'
            ,STOCK_MINIMO=${valor_update[9].children[1].value},PUNTO_REORDEN=${valor_update[10].children[1].value},STOCK_OPTIMO=${valor_update[11].children[1].value},STOCK_MAXIMO=${valor_update[12].children[1].value}
            ,UNIDAD_MATERIAL='${valor_update[13].children[1].children[0].textContent}',COSTO_UNITARIO=${valor_update[14].children[1].value},CONSUMO_MES=${valor_update[15].children[1].value}
            ,TIEMPO_CONSUMO=${valor_update[16].children[1].value}
            WHERE ID_MATERIAL=${valor_index};
  `})
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
      console.log(respose)
        // if(respose){
          alert("Pieza actualizada correctamente");
          let fila_mod=document.querySelector(`[id='${id_tabla_mod}']`).parentElement
          // console.log(fila_mod,`[id='0${id_tabla_mod}']`)
          fila_mod.children[0].textContent=valor_update[5].children[1].selectedOptions[0].textContent
            fila_mod.children[1].textContent=valor_update[0].children[1].value
              fila_mod.children[2].textContent=valor_update[1].children[1].value
                fila_mod.children[3].textContent=valor_update[2].children[1].value
                  fila_mod.children[4].textContent=valor_update[3].children[1].value

                    fila_mod.children[5].textContent=valor_update[4].children[1].children[0].textContent
                      fila_mod.children[6].textContent=valor_update[6].children[1].value
                        fila_mod.children[7].textContent=valor_update[7].children[1].value
                          fila_mod.children[8].textContent=valor_update[8].children[1].children[0].textContent

                              fila_mod.children[10].textContent=valor_update[9].children[1].value
                                fila_mod.children[11].textContent=valor_update[10].children[1].value
                                  fila_mod.children[12].textContent=valor_update[11].children[1].value
                                    fila_mod.children[13].textContent=valor_update[12].children[1].value
                                      fila_mod.children[14].textContent=valor_update[13].children[1].children[0].textContent
                                      
                                      console.log(fila_mod.children[9].textContent,fila_mod.children[13].textContent)
                              fila_mod.children[16].textContent=`$${calculo_total(parseInt(valor_update[14].children[1].value),parseFloat(fila_mod.children[9].textContent))}`;
                                       
                                      fila_mod.children[15].textContent=`$${parseFloat(valor_update[14].children[1].value).toFixed(3)}`
                                     

                                        fila_mod.children[17].textContent=valor_update[15].children[1].value
                                          fila_mod.children[18].textContent=valor_update[16].children[1].value
                                        fila_mod.className="";
                                           if (parseInt(fila_mod.children[9].textContent)>parseInt(fila_mod.children[13].textContent)){
        fila_mod.className="table-info";
     
            }
            console.log(parseInt(fila_mod.children[9].textContent),parseInt(fila_mod.children[13].textContent))
            if (parseInt(fila_mod.children[9].textContent)<=parseInt(fila_mod.children[11].textContent)){
               //  tabla.children[index].style.backgroundColor="rgb(237, 109, 109)"
               fila_mod.className="table-danger";
          
               
                    }
                    Editado=true;

          // console.log("lo")
        // }

     })
})})
selector_unidad.addEventListener("click",(event)=>{
      
  let valor_puesto=event.target.textContent;
  document.querySelector("#Unidad").textContent=valor_puesto;
 })
selector_cricticidad.addEventListener("click",(event)=>{
      
  let valor_puesto=event.target.textContent;
  document.querySelector("#Cricticidad").textContent=valor_puesto;
  document.querySelector("#Cricticidad").style.backgroundColor=event.target.style.backgroundColor
 })
 const valor_dropdown=document.querySelector(".button_drop_busq");
function agregar_lista(){
    //declarar la funcionalidad al cambiar texto
    input_busqueda.addEventListener("input",()=>{ 
      if(Editado){
        alert("Refresque la pagina antes de continuar");
        return;
      }

       let busqueda= document.getElementById("adir_input").value
       //No hacer nada cuando es vacio
       if (busqueda.trim()===""){
         if(dropdown_clientes.textContent!="Todos los inventarios")
      {
         Tabla_clientes()
        return;
      }
        
        document.querySelector(".Numero_cargados").textContent=total_material;
         tabla.innerHTML=info_temp;
         let color_fila=true;
            color_fila=true;
       //Colorear tabla blanco y gris
            colorear_tabla(color_fila);
          return;
       }else{
       }
      
       let results=[]
       contador_objetos_select=0;
       let valor_true_false=false;
       let busqueda_estantes="";
       //Ciclo para añadir los elementos que incluyan lo que se escriba

       switch (valor_dropdown.textContent) {
        case "Descripcion y Modelo":
          for (let index = 0; index < descripciones.length; index++) {
            if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) ||  modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase()) ){
              if(dropdown_clientes.textContent=="Todos los inventarios"){
                    results.push( inventario_bases[index])
                    contador_objetos_select++;
                }else{
                  let string_clientes= inventario_bases[index]["CLIENTE"];
                  // console.log(dropdown_clientes.id)
                  if(string_clientes.toString().includes(dropdown_clientes.id)){
                    results.push(inventario_bases[index])
                    contador_objetos_select++;
                  }
                }
             
          }}
          break;
          case "Ubicacion":
           if(!busqueda.toLowerCase().includes("est ")){
            return;
           }
            for (let index = 0; index < descripciones.length; index++) {
             if(ubicaciones_busqueda[index].toLowerCase().includes(busqueda.toLowerCase())){
                  if(dropdown_clientes.textContent=="Todos los inventarios"){
                    results.push( inventario_bases[index])
                    contador_objetos_select++;
                }else{
                  let string_clientes= inventario_bases[index]["CLIENTE"];
                  // console.log(dropdown_clientes.id)
                  if(string_clientes.toString().includes(dropdown_clientes.id)){
                    results.push(inventario_bases[index])
                    contador_objetos_select++;
                  }
                }
                }
              }

          break;
          case "Sobrenombre":
           for (let index = 0; index < descripciones.length; index++) {
             if(sobrenombre[index].toLowerCase().includes(busqueda.toLowerCase())){
                  if(dropdown_clientes.textContent=="Todos los inventarios"){
                    results.push( inventario_bases[index])
                    contador_objetos_select++;
                }else{
                  let string_clientes= inventario_bases[index]["CLIENTE"];
                  // console.log(dropdown_clientes.id)
                  if(string_clientes.toString().includes(dropdown_clientes.id)){
                    results.push(inventario_bases[index])
                    contador_objetos_select++;
                  }
                }
                }
              }
          break;
          case "Stock":
           for (let index = 0; index < descripciones.length; index++) {
            if (!/^\d+$/.test(busqueda)) {
                alert("Ingrese solo numeros");
                return;
              } 
             if(parseInt(stock[index])==parseInt(busqueda)){
                  if(dropdown_clientes.textContent=="Todos los inventarios"){
                    results.push( inventario_bases[index])
                    contador_objetos_select++;
                }else{
                  let string_clientes= inventario_bases[index]["CLIENTE"];
                  // console.log(dropdown_clientes.id)
                  if(string_clientes.toString().includes(dropdown_clientes.id)){
                    results.push(inventario_bases[index])
                    contador_objetos_select++;
                  }
                }
                }
              }
          break;

          case "Cricticidad":
          for (let index = 0; index < descripciones.length; index++) {
            if(Cricticidad[index].toLowerCase().includes(busqueda.toLowerCase())){
              if(dropdown_clientes.textContent=="Todos los inventarios"){
                    results.push( inventario_bases[index])
                    contador_objetos_select++;
                }else{
                  let string_clientes= inventario_bases[index]["CLIENTE"];
                  // console.log(dropdown_clientes.id)
                  if(string_clientes.toString().includes(dropdown_clientes.id)){
                    results.push(inventario_bases[index])
                    contador_objetos_select++;
                  }
                }
             
          }}
          break;
       
        default:
          break;
       }

      document.querySelector(".Numero_cargados").textContent=contador_objetos_select
    
       //eliminar datos de la lista
       tabla.innerHTML="";
       let color_fila=true;
    if(results.length>0){
    //    ciclo para añadir a la lista el contenido
       for (let i = 0; i < results.length; i++) {
             //Inicializar la tabla
          crear_Tabla(results[i]);
      
       }
       color_fila=true;
       //Colorear tabla blanco y gris
       colorear_tabla(color_fila)
    }
    })
    
 }
//agregar filas a los estantes

function crear_Tabla(tabla_in){
 
   //Declarar la variable con los valores de la fila
       var fila_a=`
    
    <td scope="row">Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</td>
    <td style="background-color: #eee;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>${tabla_in.SOBRENOMBRE}</td>
    <td>${tabla_in.TIPO_REFACCION}</td>
    <td>${tabla_in.CLIENTE}</td>
    <td>${tabla_in.TIEMPO_ENTREGA}</td>
    <td>${tabla_in.CRICTICIDAD}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
    <td>${tabla_in.STOCK_MINIMO}</td>
    <td>${tabla_in.PUNTO_REORDEN}</td>
    <td>${tabla_in.STOCK_OPTIMO}</td>
    <td>${tabla_in.STOCK_MAXIMO}</td>
    <td>${tabla_in.UNIDAD_MATERIAL}</td>
    <td>$${tabla_in.COSTO_UNITARIO}</td>
    <td>$${calculo_total(tabla_in.COSTO_UNITARIO,tabla_in.STOCK_ACTUAL)}</td>
    <td>${tabla_in.CONSUMO_MES}</td>
     <td>${tabla_in.TIEMPO_CONSUMO}</td>
     <td id="${tabla_in.ID_MATERIAL}" class="id_mat_eliminar"><button class="btn btn-success" id="Nuevo_producto" onclick="cargar_datos(this)" data-toggle="modal" data-target="#Entrada_form">Editar</button></td>
    <td style="max-width:50px" class="eliminar_P"> 
                 <button  class="button_eliminar" onclick="cargar_eliminacion(this)" data-toggle="modal" data-target="#añadirDialog">
                 Borrar
                 </button>
    </td>
     `
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
   //Si el stock es menor al punto de reorden se coloca la fila al inicio
            if (parseInt(tabla_in.STOCK_ACTUAL)<=parseInt(tabla_in.PUNTO_REORDEN)){
                tabla.prepend(añadir);
                return;
                    }
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
}
//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php", {
    method: "POST",
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
       },     
     body: JSON.stringify({ url:'info_materiales' })// }).then(response=>{
// console.log(response)
// }).catch(error=>console.log(error))
}).then(data=>{
    if (data.redirected){
        //salir
        window.location.assign(data.url)
    }
    else
    {   
        return data.json()
    }
   
// si hay sesion, obtener los datos para llenar la tabla de materiales
 }).then(id=>{
    fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           },     
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT 
   *
FROM 
    tb_material
INNER JOIN 
    tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION WHERE MATERIAL_ACTIVO=1 ORDER BY ID_MATERIAL; `})
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
let color_fila=true;
if (respose.length){
    inventario_bases=respose;
    console.log(respose.length)
    for (let index = 0; index < respose.length; index++) {
        stock.push(respose[index].STOCK_ACTUAL);
        sobrenombre.push(respose[index].SOBRENOMBRE);
       //meter todos los datos de los materiales dentro de un array
       Cricticidad.push(respose[index].CRICTICIDAD)
       descripciones.push(respose[index].DESCRIPCION_MATERIAL);
       ubicaciones_busqueda.push(`Est ${respose[index].NUMERO_ESTANTE} / ${respose[index].LETRA_ESTANTE}${respose[index].NIVEL_ESTANTE}`);
       modelos.push(respose[index].MODELO);
       //Ir sumando segun el numero de piezas y su precio

       total_material++;
       total_piezas+=parseFloat(respose[index].STOCK_ACTUAL);
       total_valor+=parseFloat(calculo_total(respose[index].COSTO_UNITARIO,respose[index].STOCK_ACTUAL));
       crear_Tabla(respose[index])
       
    }
 }else{
     //meter el resultado en un array
    descripciones.push(respose.DESCRIPCION_MATERIAL);
    Cricticidad.push(respose.CRICTICIDAD)
    modelos.push(respose.MODELO);
        stock.push(respose.STOCK_ACTUAL);
        sobrenombre.push(respose.SOBRENOMBRE);
    info_temp.push(respose)
      //Ir sumando segun el numero de piezas y su precio
    total_material++;
    total_piezas+=parseInt(respose.STOCK_ACTUAL);
    total_valor+=parseFloat(calculo_total(respose.COSTO_UNITARIO,respose.STOCK_ACTUAL));
    crear_Tabla(respose)
 }
 info_temp=tabla.innerHTML;
 // LLamar la funcion para colar los valores separados por comas en la vista
 document.querySelector(".Valor_material").textContent= separar_info(total_material.toString());
//  console.log(parseInt)
 document.querySelector(".Valor_piezas").textContent= separar_info(parseInt(total_piezas).toString());
 document.querySelector(".Valor_valor").textContent= separar_info(parseInt(total_valor).toString());
 document.querySelector(".Numero_cargados").textContent=total_material;
 
 //funcinalidad de elegir datos segun lo que se escriba
 agregar_lista();
 color_fila=true;
 //Agregar color a la tabla
colorear_tabla(color_fila);
     })
    //  ubicaciones_base.push(`Est ${respose[index].NUMERO_ESTANTE} / ${respose[index].LETRA_ESTANTE}${respose[index].NIVEL_ESTANTE}`)
 
    fetch("./php/obtener_tabla.php", {
      method: "POST",
      headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
         },     
       body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT 
 *
FROM 
  tb_ubicacion
`})
  }).then(data=>{
      //descerealizar la promesa
     return data.json()
   }).then(respose=>{
      //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
for (let index = 0; index < respose.length; index++) {
  
  ubicaciones_base.push({letra:`Est ${respose[index].NUMERO_ESTANTE} / ${respose[index].LETRA_ESTANTE}${respose[index].NIVEL_ESTANTE}`,index:respose[index].ID_UBICACION})
}
 
}})
 
 
    })

// salir de la ventana
function salir_ventana(){
    fetch("./php/salir_sesion.php"
 ).then(data=>{
    window.location.assign("./index.html");
 })}

// Evento que revela el menu desplegable de pestañas
// menu.addEventListener("click",()=>{
//    if (barra.style.display=="block")
//       barra.style.display="none"
//    else (barra.style.display="block")

// })      

//funcion que colorea las filas segun el stock
function color_aviso(fila,index){
    if (parseInt(fila.children[9].textContent)>fila.children[13].textContent){
      //   tabla.children[index].style.backgroundColor="rgb(103, 229, 103)"
        tabla.children[index].className="table-info";
        return;
            }
            if (parseInt(fila.children[9].textContent)<=fila.children[11].textContent){
               //  tabla.children[index].style.backgroundColor="rgb(237, 109, 109)"
               tabla.children[index].className="table-danger";
                return;
                    }
}

  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
//   window.onclick = function(event) {
//    if (event.target!=imagen_menu){
//         barra.style.display="none"
//    }
// }
// Si se llega mediante otra pagina, desde adelante se reinicia
window.addEventListener('pageshow', (event) => {
   console.log(localStorage)
    if (event.persisted) {
      // alert("me meti en pageshow");
        window.location.href = 'index.html';
    }})
    // Boton para ayuda
   // var boton_ayuda=document.querySelector(".ayuda_button");
    var ayudaDialog = document.getElementById("ayuda_dialog");
   //  boton_ayuda.addEventListener("click",()=>{
   //    //enseñar el modal de ayuda

   // }
   var scrollBartabla =document.querySelector(".tabla");
   document.addEventListener('keydown', function(event) {
      // console.log(scrollBartabla);
      switch(event.key) {
          case 'ArrowUp':
            scrollBartabla.scrollBy(0, -50); // Mueve el scroll hacia arriba
              break;
          case 'ArrowDown':
            scrollBartabla.scrollBy(0, 50); // Mueve el scroll hacia abajo
              break;
          case 'ArrowLeft':
            scrollBartabla.scrollBy(-50, 0); // Mueve el scroll hacia la izquierda
              break;
          case 'ArrowRight':
            scrollBartabla.scrollBy(50, 0); // Mueve el scroll hacia la derecha
              break;
      }
  });
  var reporteButton = document.getElementById("conf_Prod");
// evento para eliminar usuario
   reporteButton.addEventListener("click",()=>{
    //Quitar el focus
    reporteButton.blur()
  
            // Se transforma el valor segun la moneda elegida
          try{
                // Seleccion del id del usser por fila seleccionada
                // let numero=document.querySelector(".id_mat_eliminar").id;
                // Funcion para llamar eliminar al usuario
                eliminar_usuario(id_tabla_mod);
               
          }
          catch(error){
             console.log(error)
             alert(error)
         }
    
 })
 async function eliminar_usuario(numero){

        await fetch("./php/verificar_sesion.php").then(data=>{
               if (data.redirected){
                  //inicio
                   window.location.assign(data.url)
               }
               else
               {   
                   return data.json()
               }
              
            
            }).then(async id=>{

  await fetch("./php/activador_reporte_mes.php", {
                   method: "POST",
                   headers: {
                       'Accept': 'application/json',
                       'Content-Type': 'application/json'
                       //mandar la query con la que queremos obtener los datos de la tabla
                      },     
                    body: JSON.stringify({ ID_ADMIN:id,consulta:numero})
               }).then(data=>{
                   //descerealizar la promesa
                   console.log(data)
                  return data.json()
                }).then(async respose=>{
                   //Seleccionar el material nuevo
            console.log(respose)
            if(!respose){
              alert("Vacie el inventario y cree el reporte mensual")
              return;
            }else{
              //insertar el material nuevo
              console.log(` UPDATE tb_material SET MATERIAL_ACTIVO=0 WHERE ID_MATERIAL=${numero} ;`)
             await  fetch("./php/subir_datos.php", {
                   method: "POST",
                   headers: {
                       'Accept': 'application/json',
                       'Content-Type': 'application/json'
                       //mandar la query con la que queremos obtener los datos de la tabla
                      },     
                    body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
                     UPDATE tb_material SET MATERIAL_ACTIVO=0 WHERE ID_MATERIAL=${numero} ;
         `})
               }).then(data=>{
                   //descerealizar la promesa
                  return data.json()
                }).then(respose=>{
                   //Seleccionar el material nuevo
            console.log(respose)})
             alert("Material eliminado correctamente");
                //Recargar la pagina
                location.reload()
            }
          })
        })   
       }
    // UPDATE tb_material SET STOCK_MINIMO=ROUND(((TIEMPO_ENTREGA/TIEMPO_CONSUMO)*CONSUMO_MES) ,0) ;

    // UPDATE tb_material SET PUNTO_REORDEN=ROUND((CONSUMO_MES/2)+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_OPTIMO=ROUND(CONSUMO_MES+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_MAXIMO=ROUND(STOCK_OPTIMO*1.2 ,0) ;
    function cargar_eliminacion(props){
      let valor_bton=props.parentElement.parentElement.children
      id_tabla_mod=valor_bton[19].id
    }