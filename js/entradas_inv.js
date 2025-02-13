const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
var N_piezas=0;

var descripciones=[];
const input_busqueda=form.querySelector(".input_actualizar");
input_busqueda_usuario=form.querySelector(".input_actualizar_user");
//Declarar arrays con los datos

var inventario_bases=[];
var usuarios=[];
var usuarios_base=[];
var ubicaciones_base=[];

const url_dolar = 'https://www.banxico.org.mx/SieAPIRest/service/v1/series/SF43718/datos/oportuno?token=5108944dd57ac6db86388c8a482e62434169080aaa9bb256400416f0b755d2df';
    const url_euro = 'https://www.banxico.org.mx/SieAPIRest/service/v1/series/SF57923/datos/oportuno?token=5108944dd57ac6db86388c8a482e62434169080aaa9bb256400416f0b755d2df';
    fetch(url_dolar)

        .then(response => response.json())

        .then(data => {
          
            const resultados = data.bmx.series;
            form.querySelector(".USD").value=(1/resultados[0].datos[0].dato).toFixed(3);
         
            console.log(resultados[0].datos[0].dato)         
        })

       fetch(url_euro)

        .then(response => response.json())

        .then(data => {
          
            const resultados = data.bmx.series;
            form.querySelector(".EUR").value=(1/resultados[0].datos[0].dato).toFixed(3);
            console.log(resultados[0].datos[0].dato)         
        }).catch(error=>
        {
     console.log(error)
        })



//agregar filas a los estantes
 function crear_Tabla(tabla_in,seleccion){
// SF57923
    // SF43718
    let costo_imprimir=parseFloat(tabla_in.COSTO_UNITARIO);
    let Monedas = ['MXN','EUR', 'USD'];
    try{
      var numero_dolar=parseFloat(form.querySelector(".USD").value).toFixed(3);
      var numero_euro=parseFloat(form.querySelector(".EUR").value).toFixed(3);
      if (numero_dolar.toString()=="NaN" || numero_dolar<0 ||numero_euro.toString()=="NaN" || numero_euro<0){
         alert("Ingrese valor de dolar y euros");
         location.reload()
      }
      
  
 Monedas= Monedas.filter(moneda => moneda != seleccion);
 
 console.log(numero_dolar,numero_euro,costo_imprimir)
 switch (seleccion) {
   case "USD":
      costo_imprimir=(costo_imprimir*numero_dolar).toFixed(3);
      break;
      case "MXN":
      
      break;
      case "EUR":

           costo_imprimir=(costo_imprimir*numero_euro).toFixed(3);
      break;
      // 5108944dd57ac6db86388c8a482e62434169080aaa9bb256400416f0b755d2df
}
    }catch(error){
    alert("inserte valores de conversion");
    location.reload()
    }
 
   //separar json por celda
       var fila_a=`
    <td id="${tabla_in.ID_MATERIAL}" class="id_material_ob">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
    <td > <input type="text" class="inputs_datos" placeholder="Ingrese el proveedor" value="N/A"  ></td>
             <td id="Moneda_u">
      <input type="text" value="${costo_imprimir}"  class="inputs_datos" placeholder="Precio unitario"
      >
        <select class="valores_moneda" title="Moneda">
        <option value="">${seleccion}</option>
        <option value="">${Monedas[0]}</option>
        <option value="">${Monedas[1]}</option>
      </select>
      </td>
             <td> 
             <input type="text"  class="inputs_datos" placeholder="Ingrese el RFQ" value="N/A"></td>
             <td class="Unidades" id="1">
                 <button class="button_menos">
                     <p>-</p>
                 </button>
                 <input type="number" value="1" min="1" class="numero_unidad" id="${tabla_in.COSTO_UNITARIO}">
                 <button class="button_mas">
                     <p>+</p>
                 </button>
             </td>
             <td class="eliminar_P"> 
                 <button class="button_eliminar">
                     <p>X</p>
                 </button>
             </td>
`
return fila_a;
}

function agregar_lista(){
   //declarar la funcionalidad al cambiar texto
   input_busqueda.addEventListener("input",()=>{
      let busqueda= document.getElementById("adir_input").value
      //elminar de la vista la lista cuando es vacio
      if (busqueda.trim()===""){
         document.getElementById("resultados").style.display="none";
         return;
      }else{
         document.getElementById("resultados").style.display="block";
      }
     
      let results=[]
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < descripciones.length; index++) {
         if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase())){
            results.push(descripciones[index])
            if(results.length==4){
               break;
            }
         }
      }
      //eliminar datos de la lista
      document.getElementById("resultados").innerHTML='';
   if(results.length>0){
      //ciclo para añadir a la lista el contenido
      for (let i = 0; i < 3; i++) {
         if(i>=results.length){
            break;
                     }
         let li=document.createElement("li");
         li.textContent=results[i];
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         document.getElementById("resultados").appendChild(li).addEventListener("click",()=>{
            document.getElementById("adir_input").value=results[i];
            document.getElementById("resultados").style.display="none";

         })
         
      }
   }
   })
}
const select_ubicacion=document.querySelector(".select_ubicacion");
//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php").then(data=>{
   if (data.redirected){
      //inicio
       window.location.assign(data.url)
   }
   else
   {   
       return data.json()
   }
  

}).then(id=>{
   fetch("./php/obtener_tabla.php", {
       method: "POST",
       headers: {
           'Accept': 'application/json',
           'Content-Type': 'application/json'
           //mandar la query con la que queremos obtener los datos de la tabla
          },     
        body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,COSTO_UNITARIO,STOCK_ACTUAL,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE
FROM 
   tb_material
INNER JOIN 
   tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION ORDER BY ID_MATERIAL;`})
   }).then(data=>{
       //descerealizar la promesa
      return data.json()
    }).then(respose=>{
       //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)

if (respose.length){
   inventario_bases=respose
   for (let index = 0; index < respose.length; index++) {
      //meter todos los datos de los materiales dentro de un array
      
      descripciones.push(respose[index].DESCRIPCION_MATERIAL);
   }
}else{
   descripciones.push(respose.DESCRIPCION_MATERIAL);
   inventario_bases.push(respose)
}
//funcinalidad de elegir datos segun lo que se escriba
agregar_lista()
     
    })
   }).then(id=>{
      fetch("./php/obtener_tabla.php", {
          method: "POST",
          headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
              //mandar la query con la que queremos obtener los datos de la tabla
             },     
           body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT * FROM tb_ubicacion
`})
      }).then(data=>{
          //descerealizar la promesa
         return data.json()
       }).then(respose=>{
          //si es array se hace con ciclo y si no, solo se llama la primera
   console.log(respose)
   if (respose.length){
      for (let index = 0; index < respose.length; index++) {
         //meter todos los datos de los materiales dentro de un array
         ubicaciones_base.push({ID_UBICACION:respose[index].ID_UBICACION,NOMBRE:"Est "+respose[index].NUMERO_ESTANTE+" / "+respose[index].LETRA_ESTANTE+respose[index].NIVEL_ESTANTE})
         let añadir_ub=document.createElement("option");
           
               añadir_ub.innerHTML="Est "+respose[index].NUMERO_ESTANTE+" / "+respose[index].LETRA_ESTANTE+respose[index].NIVEL_ESTANTE;
               añadir_ub.id=respose[index].ID_UBICACION
               select_ubicacion.append(añadir_ub);
      }
   }else{

      ubicaciones_base.push({ID_UBICACION:respose.ID_UBICACION,NOMBRE:"Est "+respose.NUMERO_ESTANTE+" / "+respose.LETRA_ESTANTE+respose.NIVEL_ESTANTE})
      let añadir_ub=document.createElement("option");
           
      añadir_ub.innerHTML="Est "+respose.NUMERO_ESTANTE+" / "+respose.LETRA_ESTANTE+respose.NIVEL_ESTANTE;
      añadir_ub.id=respose.ID_UBICACION
      select_ubicacion.append(añadir_ub);
   }
       })
      })


// salir de la ventana
function salir_ventana(){
   fetch("./php/salir_sesion.php"
).then(data=>{
   window.location.assign("./index.html");
})}

// Evento que revela el menu desplegable de pestañas
menu.addEventListener("click",()=>{
   if (barra.style.display=="block")
      barra.style.display="none"
   else (barra.style.display="block")

})
//Funcion para añadir la funcionalidad de los botones de sumar y restar
function sum_rest(index){
   
    const filas = tabla.children[index];
    form.querySelector(".valorp").innerHTML=N_piezas;
    var btn_disminuir=filas.querySelector(".button_menos");
    var btn_añadir=filas.querySelector(".button_mas");
    var btn_eliminar=filas.querySelector(".button_eliminar");
    input_unidad=filas.querySelector(".numero_unidad");
    //Cambiar el valor del input
      var valor_input=parseInt(input_unidad.value)

       
      input_unidad.addEventListener("change",(events )=>{
         // evento para determinar si es valido el numero de unidades y sumarlas al resultado final
         if (parseInt(filas.querySelector(".numero_unidad").value)>0){
            N_piezas=N_piezas-valor_input+parseInt(filas.querySelector(".numero_unidad").value);
            form.querySelector(".valorp").innerHTML=N_piezas;
            valor_input=parseInt(filas.querySelector(".numero_unidad").value);
         }
         else{
            //regresa al mismo valor si no es diferente
            filas.querySelector(".numero_unidad").value=valor_input;
         }
     
      })
    //eliminar producto
    btn_eliminar.addEventListener("click",()=>{
      
       let numero=filas.querySelector(".numero_unidad").value;
       N_piezas=N_piezas-numero;
       form.querySelector(".valorp").innerHTML=N_piezas;
       filas.remove()
    })
    //sumar producto
    btn_añadir.addEventListener("click",()=>{
       filas.querySelector(".numero_unidad").value++;
       N_piezas++;
       valor_input++;
       form.querySelector(".valorp").innerHTML=N_piezas;
     })
    //disminuir producto
    btn_disminuir.addEventListener("click",()=>{
       if (filas.querySelector(".numero_unidad").value>1){
          filas.querySelector(".numero_unidad").value--;
          N_piezas--;
          valor_input--;
          form.querySelector(".valorp").innerHTML=N_piezas;
       }

       else {} 
     })

    }
//inicializar las filas por defecto
   //  for (let index = 0; index < tabla.children.length; index++) {
   //    sum_rest(index)
   //    }
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
    var boton_crear_reporte=document.getElementById("Entrada")
//modal para generar ajuste
   boton_crear_reporte.addEventListener("click",()=>{
      añadirDialog.showModal();
   })
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      añadirDialog.close();
    });
    //recargar la pagina al realizar el cambio del modal
   var reporteButton = document.getElementById("conf_Prod");
   reporteButton.addEventListener("click",()=>{
    
      document.getElementById("adir_input").value="";
     

         
            try{
               try{
               var numero_dolar=parseFloat(form.querySelector(".USD").value).toFixed(3);
               var numero_euro=parseFloat(form.querySelector(".EUR").value).toFixed(3);
              
            
               if (numero_dolar.toString()=="NaN" || numero_dolar<0 ||numero_euro.toString()=="NaN" || numero_euro<0){
                  alert("Ingrese valor de dolar y euros");
                  return
               }

               // numero_dolar=numero_dolar*valor_unidades;
               // numero_dolar.toFixed(2);
               // numero_euro.to
            }
            catch(error){
                alert("Ingrese valor de dolar y euros");
                  return
            }

            //    let s=document.querySelector(".tabla_cuerpo");
               for (let ind = 0; ind < tabla.children.length; ind++) {
                  //por cada material se seleccionan sus datos
                
                  let filas = tabla.children[ind];
                  let texto=tabla.children[ind].children;
                  let valor_unidades=texto[8].querySelector(".numero_unidad").value;
                  valor_unidades=parseFloat(valor_unidades)
                  id_fila=parseInt(filas.querySelector(".id_material_ob").id);
                  id_fila=id_fila/1000000;
                  let moneda_material=filas.querySelector(".valores_moneda").selectedOptions[0].textContent;
                  let valor_unitario_selec=parseFloat(texto[6].children[0].value);
                
                  console.log(moneda_material)
                  switch (moneda_material) {
                     case "USD":
                        valor_unitario_selec=(valor_unitario_selec/numero_dolar).toFixed(3)
                        
                        break;
                        case "MXN":
                        
                        break;
                        case "EUR":

                             valor_unitario_selec=(valor_unitario_selec/numero_euro).toFixed(3)
                        break;
                  
                  }
                  console.log (valor_unitario_selec)
                  let seleccion_Valor=valor_unitario_selec;
               //Se guarda el nuevo valor de los materiales
               let unidades_Guardadas=parseFloat( inventario_bases[id_fila-1].STOCK_ACTUAL);
               console.log("Este es mi id ",id_fila,"inventario :",inventario_bases[id_fila-1].STOCK_ACTUAL )
               inventario_bases[id_fila-1].STOCK_ACTUAL=parseFloat(inventario_bases[id_fila-1].STOCK_ACTUAL)+valor_unidades
               console.log(inventario_bases[id_fila-1].STOCK_ACTUAL )
               inventario_bases[id_fila-1].STOCK_ACTUAL.toFixed(2);
               console.log(inventario_bases[id_fila-1].STOCK_ACTUAL )
              
               let Costo_guardado=parseFloat(inventario_bases[id_fila-1].COSTO_UNITARIO);
               if (valor_unitario_selec!=Costo_guardado){
                     console.log(valor_unidades);
                     console.log(Costo_guardado);
                     console.log(valor_unitario_selec);
                     console.log(unidades_Guardadas);
                     valor_unitario_selec=(((valor_unitario_selec*valor_unidades)+(Costo_guardado*unidades_Guardadas))/(valor_unidades+unidades_Guardadas)).toFixed(3);
                     
                     console.log(valor_unitario_selec);
               }
               //Verificar de nuevo la sesion
               fetch("./php/verificar_sesion.php").then(data=>{
                  if (data.redirected){
                     //salir
                      window.location.assign(data.url)
                  }
                  else
                  {   
                      return data.json()
                  }
                 
               
               })
               .then(id=>{
                  console.log(id)
                  //Subir la salida de los datos y actualizar el producto
                  fetch("./php/subir_datos.php", {
                      method: "POST",
                      headers: {
                          'Accept': 'application/json',
                          'Content-Type': 'application/json'
                         },     
                       body: JSON.stringify({ ID_ADMIN:id,consulta:`
                        INSERT INTO tb_pedido_entrada(ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA,
                         PROVEEDOR, RFQ) VALUES (${id},${inventario_bases[id_fila-1].ID_MATERIAL},
                         :a,${valor_unidades}, ${parseFloat(valor_unitario_selec)*valor_unidades},'${texto[5].children[0].value}','${texto[7].children[0].value}')
              `,actualizar:`UPDATE tb_material SET STOCK_ACTUAL=${inventario_bases[id_fila-1].STOCK_ACTUAL},COSTO_UNITARIO=${seleccion_Valor} WHERE ID_MATERIAL=${inventario_bases[id_fila-1].ID_MATERIAL};
              `})
                  }).then(o=>{
                     let numero=filas.querySelector(".numero_unidad").value;
         N_piezas=N_piezas-numero;
         //colocar el valor final de las piezas
        
         form.querySelector(".valorp").innerHTML=N_piezas;
         filas.remove()
                  })
               
            
               })
         
               }
               // window.alert("Salida registrada correctamente")
               window.alert("Ajuste realizado exitosamente")

            }
            catch(error){
               console.log(error)
               alert(error)
           }
      
   })

   var añadirButton = document.getElementById("Agregar");

   
   //diseño de la fila para cargar
   const fila_a=`
                  <th scope="row">None</th>
                  <td>None</td>
                  <td>None</td>
                  <td>None</td>
                  <td>None</td>
                  <td> <input type="text" value="N/A" min="1" class="inputs_datos" placeholder="Ingrese Proveedor"></td>
                  <td> <input type="number" value="20" min="1" class="inputs_datos" placeholder="Ingrese Costo Unitario"></td>
                  <td> <input type="text" value="" class="inputs_datos" placeholder="Ingrese RFQ"></td>
                  <td class="Unidades" id="1">
                      <button class="button_menos">
                          <p>-</p>
                      </button>
                      <input type="number" value="1" min="1" class="numero_unidad">
                      <button class="button_mas">
                          <p>+</p>
                      </button>
                  </td>
                  <td class="eliminar_P"> 
                      <button class="button_eliminar">
                          <p>X</p>
                      </button>
                  </td>`
                  

   //funcionalidad del boton para añadir mas filas
   añadirButton.addEventListener("click",()=>{
      let valor_elegido=document.getElementById("adir_input").value;
      //limpiar el valor de eleccion de material cuando se confirma
      document.getElementById("resultados").style.display="none";
      document.getElementById("adir_input").value="";
      for (let i = 0; i < inventario_bases.length; i++) {
         //buscar el material escrito en el inventario
         if(inventario_bases[i].DESCRIPCION_MATERIAL==valor_elegido){
            try{
               //Crear la fila donde se escribira el inventario que se eligio
               var añadir=document.createElement("tr");
               let moneda_elegida=document.querySelector(".valores_moneda_in")
               console.log(moneda_elegida.selectedOptions[0].textContent
               )
               añadir.innerHTML=crear_Tabla(inventario_bases[i],moneda_elegida.selectedOptions[0].textContent);

               tabla.append(añadir);
               try{
                  var numero_s=parseInt(form.querySelector(".numero_ajus").value);
                  if (numero_s.toString()=="NaN" || numero_s<1){
                     window.reload()
                  }
                  }catch(error){
                     location.reload()
                  }


            tabla.children[tabla.children.length-1].querySelector(".numero_unidad").value=numero_s;
         N_piezas=N_piezas+numero_s;
         sum_rest(tabla.children.length-1);
               // N_piezas++;
               //inicializar la funcionalidad de los botones
              

            }catch(error){
               console.log(error)
            }
           
            return;
         }
         console.log(valor_elegido,inventario_bases[i].DESCRIPCION_MATERIAL )
      }
      alert("Inventario no encontrado");
   
      // try{
      //    var añadir=document.createElement("tr");
      //    añadir.innerHTML=fila_a;
      //    tabla.append(añadir);
      //    //try para identificar si es un numero el que se agrega en el input
      //    try{
      //    var numero_s=parseInt(form.querySelector(".numero_ajus").value);
      //    if (numero_s.toString()=="NaN" || numero_s<1){
      //       window.reload()
      //    }
      //    }catch(error){
      //       location.reload()
      //    }
      //    //actualizar el numero de unidades segun el input
      //    tabla.children[tabla.children.length-1].querySelector(".numero_unidad").value=numero_s;
      //    N_piezas=N_piezas+numero_s;
      //    sum_rest(tabla.children.length-1);
      // }catch(error){
      //    console.log(error)
      // }
      
    
   })


   

var modal = document.getElementById("Entrada_form");

// Boton que abre el modar
var nuevo_p =document.getElementById("Nuevo_producto");

// span que cierra el modal
var span = document.getElementsByClassName("close")[0];

// abrir el modal cuando se clickee
nuevo_p.onclick = function() {
modal.style.display = "block";
}

// cerrr el modal cuando se clickee el span
span.onclick = function() {
modal.style.display = "none";
console.log("hola")
}

// Cuando el usuario presione en cualquier lugar se cierra el modal
window.onclick = function(event) {
   var imagen_menu=document.querySelector(".imagenMenu");
   
if (event.target == modal) {
modal.style.display = "none";
}
if (event.target!=imagen_menu){
   barra.style.display="none"
}
}

window.addEventListener('pageshow', (event) => {
   if (event.persisted || localStorage.length === 0) {
       window.location.href = 'index.html';
   }})

   codigo_barras='';

   form.addEventListener('keydown', (event) => {
    
      if (event.key === 'Enter' && codigo_barras!=='') {
            console.log(codigo_barras)
            //buscar el material escrito en el inventario
            if (codigo_barras.toString()=="NaN" ||codigo_barras<0 ||parseInt(codigo_barras).toString()=="NaN"){
               codigo_barras="";
               alert("Valor de escaner invalido");
               return
            }
        
            let division_codigo=parseInt(codigo_barras) % 1000000;
            let valor_codigo=inventario_bases[division_codigo]
            
            if(valor_codigo){
               console.log(valor_codigo)
               try{
                  //Crear la fila donde se escribira el inventario que se eligio
                  var añadir=document.createElement("tr");
                  let moneda_elegida=document.querySelector(".valores_moneda_in")
         console.log(moneda_elegida.selectedOptions[0].textContent
         )
         añadir.innerHTML=crear_Tabla(valor_codigo,moneda_elegida.selectedOptions[0].textContent);
              
                  tabla.append(añadir);
                  try{
                     var numero_s=parseInt(form.querySelector(".numero_ajus").value);
                     if (numero_s.toString()=="NaN" || numero_s<1){
                        window.reload()
                     }
                     }catch(error){
                        location.reload()
                     }
                     tabla.children[tabla.children.length-1].querySelector(".numero_unidad").value=numero_s;
                     N_piezas=N_piezas+numero_s;
                     sum_rest(tabla.children.length-1);

               }catch(error){
                  console.log(error)
               }
               codigo_barras="";
               return;
            }
         alert("Inventario no encontrado");
        codigo_barras="";
     }
     if(codigo_barras==="Enter"){
      codigo_barras=event.key
     }
     if(event.key!=="Shift"){
      codigo_barras+=event.key
     }
     
   })
   var updateButton_nuevo = document.getElementById("anadir_nuevo");
   var cancelButton_nuevo = document.getElementById("cancel_nuevo");
   var form_sel=document.querySelector(".modal-content");
   const campos_req=form.querySelectorAll('[required]')
   
   // const valores_campos= form.querySelectorAll(".Input_fomulario");
  
    updateButton_nuevo.addEventListener("click", function (event) {
      let values_campos=[]
      for (let index = 0; index < campos_req.length; index++) {
         // console.log(campos_req[index].className)
         if(!campos_req[index].value){
            alert("Rellene todos los campos")
            event.preventDefault();
            return;
         }
         if(campos_req[index].className =="Input_fomulario select_ubicacion"){
            // values_campos.push(campos_req[index].sel)
            values_campos.push(campos_req[index].selectedOptions[0].id)
         }
         else{
            values_campos.push(campos_req[index].value)

         }
      }
      console.log(`
          INSERT INTO tb_material(ID_UBICACION, DESCRIPCION_MATERIAL, MARCA,MODELO, TIPO_REFACCION, CLIENTE, TIEMPO_ENTREGA, CRICTICIDAD, STOCK_ACTUAL, STOCK_MINIMO, PUNTO_REORDEN, STOCK_OPTIMO, STOCK_MAXIMO, UNIDAD_MATERIAL, COSTO_UNITARIO, CONSUMO_MES, TIEMPO_CONSUMO)
               VALUES (${values_campos[5]},'${values_campos[0]}','${values_campos[1]}','${values_campos[2]}','${values_campos[4]}','${values_campos[6]}',${values_campos[7]},'${values_campos[8]}',${values_campos[9]},${values_campos[10]},${values_campos[11]},${values_campos[12]},${values_campos[13]},'${values_campos[14]}',${values_campos[15]},${values_campos[16]},${values_campos[17]});
              
         `)
      fetch("./php/verificar_sesion.php").then(data=>{
         if (data.redirected){
            //inicio
             window.location.assign(data.url)
         }
         else
         {   
             return data.json()
         }
        
      
      }).then(id=>{
         fetch("./php/subir_datos.php", {
             method: "POST",
             headers: {
                 'Accept': 'application/json',
                 'Content-Type': 'application/json'
                 //mandar la query con la que queremos obtener los datos de la tabla
                },     
              body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
               INSERT INTO tb_material(ID_UBICACION, DESCRIPCION_MATERIAL, MARCA,MODELO, TIPO_REFACCION, CLIENTE, TIEMPO_ENTREGA, CRICTICIDAD, STOCK_ACTUAL, STOCK_MINIMO, PUNTO_REORDEN, STOCK_OPTIMO, STOCK_MAXIMO, UNIDAD_MATERIAL, COSTO_UNITARIO, CONSUMO_MES, TIEMPO_CONSUMO)
               VALUES (${values_campos[5]},'${values_campos[0]}','${values_campos[1]}','${values_campos[2]}','${values_campos[4]}','${values_campos[6]}',${values_campos[7]},'${values_campos[8]}',${values_campos[9]},${values_campos[10]},${values_campos[11]},${values_campos[12]},${values_campos[13]},'${values_campos[14]}',${values_campos[15]},${values_campos[16]},${values_campos[17]});
   `})
         }).then(data=>{
             //descerealizar la promesa
            return data.json()
          }).then(respose=>{
             //si es array se hace con ciclo y si no, solo se llama la primera
      console.log(respose)
      fetch("./php/subir_datos.php", {
         method: "POST",
         headers: {
             'Accept': 'application/json',
             'Content-Type': 'application/json'
             //mandar la query con la que queremos obtener los datos de la tabla
            },     
          body: JSON.stringify({ ID_ADMIN:id,consulta:false,actualizar:`
              select ID_MATERIAL from tb_material order by ID_MATERIAL DESC limit 1
            `})
     }).then(data=>{
         //descerealizar la promesa
        return data.json()
      }).then(respose=>{
         id_material_nuevo=respose
         console.log(respose)
console.log(`
                     INSERT INTO tb_pedido_entrada( ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ) 
                     VALUES (${id},${id_material_nuevo.ID_MATERIAL},:a,${values_campos[9]}, ${values_campos[15]},${values_campos[3]},${values_campos[18]});
                     `)
         fetch("./php/subir_datos.php", {
                   method: "POST",
                   headers: {
                       'Accept': 'application/json',
                       'Content-Type': 'application/json'
                       //mandar la query con la que queremos obtener los datos de la tabla
                      },     
                    body: JSON.stringify({ ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_entrada( ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ) 
                     VALUES (${id},${id_material_nuevo.ID_MATERIAL},:a,${values_campos[9]}, ${values_campos[15]},'${values_campos[3]}','${values_campos[18]}');
                     `})
               }).then(data=>{
                   //descerealizar la promes
            alert("Datos subidos correctamente");
            document.querySelector(".modal-content").reset();
            modal.style.display = "none";

      })
 
          })
   
         })
      })
    
      // document.querySelector(".modal-content").reset();
      // modal.style.display = "none";
    });
    cancelButton_nuevo.addEventListener("click", function () {
     
      document.querySelector(".modal-content").reset();
      modal.style.display = "none";
    });