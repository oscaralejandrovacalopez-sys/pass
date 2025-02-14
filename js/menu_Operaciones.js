const form = document.querySelector("body");
const menu= form.querySelector(".menu_operaciones");
const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
const input_busqueda=form.querySelector(".input_actualizar");
input_busqueda_usuario=form.querySelector(".input_actualizar_user");
//Declarar arrays con los datos

var inventario_bases=[];
var usuarios=[];
var usuarios_base=[];



//agregar filas a los estantes
function crear_Tabla(tabla_in){
   //separar json por celda
       var fila_a=`
    <td id="${tabla_in.ID_MATERIAL}" class="id_material_ob">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
    <td> <input type="text" class="inputs_datos" placeholder="Ingrese la linea" id="" ></td>
             <td> <input type="text"  class="inputs_datos" placeholder="Ingrese el proyecto"></td>
             <td> <input type="text"  class="inputs_datos" placeholder="Ingrese el area"></td>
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
function agregar_lista_usuarios(){
   //declarar la funcionalidad al cambiar texto
   input_busqueda_usuario.addEventListener("input",()=>{
      let busqueda= document.getElementById("user_input").value

      //elminar de la vista la lista cuando es vacio
      if (busqueda.trim()===""){
         document.getElementById("resultados_user").style.display="none";
         return;
      }else{
         document.getElementById("resultados_user").style.display="block";
      }
     
      let results=[]
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      console.log(usuarios)
      for (let index = 0; index < usuarios.length; index++) {
         if(usuarios[index].toString().toLowerCase().includes(busqueda.toLowerCase())){
            results.push(usuarios[index]);
            console.log(results);
            if(results.length==4){
               break;
            }
         }
      }
      //eliminar datos de la lista
      document.getElementById("resultados_user").innerHTML='';
   if(results.length>0){
      //ciclo para añadir a la lista el contenido
      for (let i = 0; i < 3; i++) {
         if(i>=results.length){
            break;
                     }
         let li=document.createElement("li");
         li.textContent=results[i];
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         document.getElementById("resultados_user").appendChild(li).addEventListener("click",()=>{
            document.getElementById("user_input").value=results[i];
            document.getElementById("resultados_user").style.display="none";

         })
         
      }
   }
   })
  
}
//lista para los materiales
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

//verificar que hay sesion iniciada
fetch("./php/verificar_sesion.php").then(data=>{
   if (data.redirected){
      //salir
       window.location.assign(data.url)
   }
   else
   {   
       return data.json()
   }
  //Si hay sesion obtener los datos de los materiales

}).then(id=>{
   fetch("./php/obtener_tabla.php", {
       method: "POST",
       headers: {
           'Accept': 'application/json',
           'Content-Type': 'application/json'
           //mandar la query con la que queremos obtener los datos de la tabla
          },     
        body: JSON.stringify({ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,COSTO_UNITARIO,STOCK_ACTUAL,PUNTO_REORDEN,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE
FROM 
   tb_material
INNER JOIN 
   tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION ORDER BY ID_MATERIAL; `})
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
    //Se obtiene tambien los usuarios
      fetch("./php/obtener_tabla.php", {
          method: "POST",
          headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
             },     
           body: JSON.stringify({ ID_ADMIN:id,consulta:`
   SELECT * FROM tb_usuario;`})
      }).then(data=>{
          //descerealizar la promesa
         return data.json()
       }).then(respose=>{
          //si es array se hace con ciclo y si no, solo se llama la primera
   console.log(respose);
   if (respose.length){
      usuarios_base=respose
      for (let index = 0; index < respose.length; index++) {
         //Se guardan todos los usuarios en un array
         usuarios.push(parseInt(respose[index].N_NOMINA));
         //  usuarios_base.push[respose[index]]
         
      }
   }else{
      usuarios.push(parseInt(respose.N_NOMINA));
      usuarios_base.push(respose)
   }
   //funcionalidad para elegir usuario
   agregar_lista_usuarios()
       })
   
})


var N_piezas=0;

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
// ciclo para declarar los botones que disminuiran o aumentaran los productos
function sum_rest(index){
      
      const filas = tabla.children[index];
      //Definir el numero de el input
      input_unidad=filas.querySelector(".numero_unidad");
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

      form.querySelector(".valorp").innerHTML=N_piezas;
      var btn_disminuir=filas.querySelector(".button_menos");
      var btn_añadir=filas.querySelector(".button_mas");
      var btn_eliminar=filas.querySelector(".button_eliminar");
      //eliminar producto
      btn_eliminar.addEventListener("click",()=>{
        
         let numero=filas.querySelector(".numero_unidad").value;
         N_piezas=N_piezas-numero;
         //colocar el valor final de las piezas
        
         form.querySelector(".valorp").innerHTML=N_piezas;
         filas.remove()
      })
      //añadir 1 pieza con el boton con el mas
      btn_añadir.addEventListener("click",()=>{
         filas.querySelector(".numero_unidad").value++;
         N_piezas++;
         valor_input++;
         //colocar el valor final de las piezas
         form.querySelector(".valorp").innerHTML=N_piezas;
       })
       //añadir 1 pieza con el boton con el menos
      btn_disminuir.addEventListener("click",()=>{
         if (filas.querySelector(".numero_unidad").value>1){
            filas.querySelector(".numero_unidad").value--;
            N_piezas--;
            valor_input--;
            //colocar el valor final de las piezas
            form.querySelector(".valorp").innerHTML=N_piezas;
         }

         else {} 
       })

      }
// ciclo para la funcionalidad de las filas pre cargadas
// for (let index = 0; index < tabla.children.length; index++) {
// sum_rest(index)
// }
var cancelButton_añadir = document.getElementById("cancel_añadir");
   var añadirDialog = document.getElementById("añadirDialog");
   var añadirButton = document.getElementById("conf_Prod");

      
   //añadir fila al dar click en añadir
   añadirButton.addEventListener("click",(event)=>{
     
      let valor_elegido=document.getElementById("adir_input").value;
      console.log(event);
      //limpiar el valor de eleccion de material cuando se confirma
      document.getElementById("resultados").style.display="none";
      document.getElementById("adir_input").value="";
     console.log( inventario_bases)
      for (let i = 0; i < inventario_bases.length; i++) {
         //buscar el material escrito en el inventario
         if(inventario_bases[i].DESCRIPCION_MATERIAL==valor_elegido){
            console.log("gola")
            try{
               //Crear la fila donde se escribira el inventario que se eligio
               var añadir=document.createElement("tr");
           
               añadir.innerHTML=crear_Tabla(inventario_bases[i]);
               tabla.append(añadir);
               N_piezas++;
               //inicializar la funcionalidad de los botones
               sum_rest(tabla.children.length-1)
              

            }catch(error){
               console.log(error)
            }
           
            return;
         }
         console.log(valor_elegido,inventario_bases[i].DESCRIPCION_MATERIAL )
      }
      alert("Inventario no encontrado");
     
   })
   
   //mostrar el modal de el boton añadir
   boton_añadir.addEventListener("click",()=>{
      añadirDialog.showModal();
   })
   //modal para ingresar usuario
   var updateButton = document.querySelector(".confirmarSalida");
   var cancelButton = document.getElementById("cancel");
   var favDialog = document.getElementById("favDialog");

   // modal de los usuarios
   updateButton.addEventListener("click", function () {
     
      for (let i = 0; i < tabla.children.length; i++) {
         //verificar si los inputs estan vacios
         let filas = tabla.children[i];
         let texto=tabla.children[i].children;
         let valor_linea=texto[5].children[0].value;
         let valor_proyecto=texto[6].children[0].value
         let valor_area=texto[7].children[0].value
         let valor_unidades=texto[8].querySelector(".numero_unidad").value
         let id_fila=parseInt(filas.querySelector(".id_material_ob").id);
       
          valor_unidades=parseFloat(valor_unidades);
//verificar si el valor actual es mayor que el requerido
console.log()
console.log( id_fila % 1000000-1)
       if (valor_unidades>inventario_bases[id_fila % 1000000-1].STOCK_ACTUAL){
         alert("Numero insuficiente de material");
         return;
         }
      if (valor_linea==""){
         break ;
      }
      if (valor_proyecto==""){
         break ;
      } if (valor_area==""){
         break ;
      }
      if(i==tabla.children.length-1){
         favDialog.showModal();
         return;
      }
      }
      alert("Rellene todos los campos")
      

   
   });
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      añadirDialog.close();
    });
   // Cerrar el modal
   cancelButton.addEventListener("click", function () {
     favDialog.close();
     añadirDialog.close();
   });
   //Recargar pantalla cuando se realice la salida
   var salidaButton = document.getElementById("conf_S");
   salidaButton.addEventListener("click",()=>{

      let nombre_eleccion=document.getElementById("user_input").value;
      document.getElementById("user_input").value="";

      for (let i = 0; i < usuarios_base.length; i++) {
         //Verificar que el usuario elegido exista
         if(usuarios_base[i].N_NOMINA==nombre_eleccion){
            try{
               
               for (let ind = 0; ind < tabla.children.length; ind++) {
                  //por cada material se seleccionan sus datos
                  let filas = tabla.children[ind];
                  id_fila=parseInt(filas.querySelector(".id_material_ob").id);
                  id_fila=id_fila % 1000000;
                  let texto=tabla.children[ind].children;
               let valor_unidades=texto[8].querySelector(".numero_unidad").value;
               valor_unidades=parseFloat(valor_unidades)
               //Se guarda el nuevo valor de los materiales

               console.log("Este es mi id ",id_fila,"inventario :",inventario_bases[id_fila].STOCK_ACTUAL )
               inventario_bases[id_fila].STOCK_ACTUAL=((inventario_bases[id_fila].STOCK_ACTUAL)-valor_unidades)
               inventario_bases[id_fila].STOCK_ACTUAL.toFixed(2);
               console.log(`
                        INSERT INTO tb_pedido_salida(ID_ADMIN,ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO,
                         AREA_SOLICITANTE, LINEA, PROYECTO) VALUES (${usuarios_base[i].ID_USUARIO},${inventario_bases[id_fila].ID_MATERIAL},
                         :a,${valor_unidades}, ${inventario_bases[id_fila].COSTO_UNITARIO*valor_unidades},'${texto[7].children[0].value}','${texto[5].children[0].value}','${texto[6].children[0].value}')
              `,`UPDATE tb_material SET STOCK_ACTUAL=${inventario_bases[id_fila].STOCK_ACTUAL} WHERE ID_MATERIAL=${inventario_bases[id_fila].ID_MATERIAL};
              `)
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
                  //Subir la salida de los datos y actualizar el producto
                  fetch("./php/subir_datos.php", {
                      method: "POST",
                      headers: {
                          'Accept': 'application/json',
                          'Content-Type': 'application/json'
                         },     
                       body: JSON.stringify({ ID_ADMIN:id,consulta:`
                        INSERT INTO tb_pedido_salida(ID_ADMIN,ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO,
                         AREA_SOLICITANTE, LINEA, PROYECTO) VALUES (${id},${usuarios_base[i].ID_USUARIO},${inventario_bases[id_fila].ID_MATERIAL},
                         :a,${valor_unidades}, ${inventario_bases[id_fila].COSTO_UNITARIO*valor_unidades},'${texto[7].children[0].value}','${texto[5].children[0].value}','${texto[6].children[0].value}')
              `,actualizar:`UPDATE tb_material SET STOCK_ACTUAL=${inventario_bases[id_fila].STOCK_ACTUAL} WHERE ID_MATERIAL=${inventario_bases[id_fila].ID_MATERIAL};
              `})
                  }).then(o=>{
                     let numero=filas.querySelector(".numero_unidad").value;
         N_piezas=N_piezas-numero;
         //colocar el valor final de las piezas
         if(inventario_bases[id_fila].PUNTO_REORDEN > inventario_bases[id_fila].STOCK_ACTUAL){
            fetch("./php/subir_datos.php", {
               method: "POST",
               headers: {
                   'Accept': 'application/json',
                   'Content-Type': 'application/json'
                  },     
                body: JSON.stringify({ ID_ADMIN:id,actualizar:false,
                  consulta:`INSERT INTO tb_reporte_maximos_min( ID_ADMIN, ID_MES, ID_MATERIAL, RAZON) VALUES (${id},:a,${inventario_bases[id_fila].ID_MATERIAL}, 'Minimo');
       `})
           }).then(p=>{
            window.alert("Minimo alcanzado alcanzado de "+ inventario_bases[id_fila].DESCRIPCION_MATERIAL)
           })
         }
         form.querySelector(".valorp").innerHTML=N_piezas;
         filas.remove()
                  })
               
            
               })
         
               }
               window.alert("Salida registrada correctamente")


            }catch(error){
               console.log(error)
               alert(error)
           }
           
          return;
         alert("hola")
          }
         
        }
     alert("Usuario no registrado")


     


    })
  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
  window.onclick = function(event) {
  
   if (event.target == añadirDialog||event.target==favDialog) {
   añadirDialog.close();
   favDialog.close();
   }
   if (event.target!=imagen_menu){
        barra.style.display="none"
   }

}
codigo_barras='';
window.addEventListener('pageshow', (event) => {
   if (event.persisted || localStorage.length === 0) {
       window.location.href = 'index.html';
   }})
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
              
                  añadir.innerHTML=crear_Tabla(valor_codigo);
                  tabla.append(añadir);
                  N_piezas++;
                  //inicializar la funcionalidad de los botones
                  sum_rest(tabla.children.length-1)
                 
   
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