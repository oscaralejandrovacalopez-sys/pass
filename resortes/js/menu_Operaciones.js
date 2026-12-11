const form = document.querySelector("body");
// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
var modelos=[];
var modelo_elegido;
var qr_elegido;
const input_busqueda=form.querySelector(".input_actualizar");
input_busqueda_usuario=form.querySelector(".input_actualizar_user");
focus(form)
//Declarar arrays con los datos

var inventario_bases=[];
var usuarios=[];
var qr=[];  
var usuarios_base=[];

//agregar filas a los estantes
function crear_Tabla(tabla_in){
   //separar json por celda y agregar los elementos html que se necesitaran
       var fila_a=`
    <td id="${tabla_in.ID_MATERIAL}" class="id_material_ob">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td>${tabla_in.MARCA}</td>
    <td>${tabla_in.MODELO}</td>
    <td>Est ${tabla_in.NUMERO_ESTANTE} / ${tabla_in.LETRA_ESTANTE}${tabla_in.NIVEL_ESTANTE}</td>
    <td>${tabla_in.STOCK_ACTUAL}</td>
    <td> <input type="text" class="inputs_datos" placeholder="Ingrese la linea" id="Linea_input" autocomplete="on" ></td>
             <td> <div class="dropdown">
                            
                                      <button class="btn btn-secondary dropdown-toggle button_puesto" type="button" data-toggle="dropdown" aria-expanded="false">Proyecto</button>
                                      <ul class="dropdown-menu lista_puestos p-0">
                                        <li class="dropdown-item" >AUDI</li>
                                        <li class="dropdown-item" >THUNDER MX</li>
                                        <li class="dropdown-item">FORD</li>
                                        <li class="dropdown-item">VOLKSWAGEN</li>
                                        <li class="dropdown-item">DPT. DE INGENIERIA</li>
                                         <li class="dropdown-item">METROLOGIA</li>
                                         <li class="dropdown-item">GERENCIA</li>
                                         <li class="dropdown-item">EDIFICIOS</li>
                                         <li class="dropdown-item">OTRO</li>
                                        
                                      </ul>
                                    </div></td>
             <td> <input type="text"  class="inputs_datos" id="Area_input" placeholder="Ingrese el area" autocomplete="on"></td>
             <td class="Unidades" id="1">
                 <button class="button_menos btn btn-danger" >
                     <p>-</p>
                 </button>
                 <input type="number" value="1" min="1" class="numero_unidad" id="${tabla_in.COSTO_UNITARIO}">
                 <button class="button_mas btn btn-primary">
                     <p>+</p>
                 </button>
             </td>
             <td class="eliminar_P"> 
                 <button class="button_eliminar btn btn-outline-danger">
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
      let results_qr=[]
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      console.log(usuarios)
      for (let index = 0; index < usuarios.length; index++) {
         if(usuarios[index].toString().toLowerCase().includes(busqueda.toLowerCase()) || qr[index].toString().toLowerCase().includes(busqueda.toLowerCase())){
            results.push(usuarios[index]);
            results_qr.push(qr[index])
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
            qr_elegido=results_qr[i];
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
     
      let results=[];
      let modelos_t=[];
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < descripciones.length; index++) {
         if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) || modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase())){
            results.push(descripciones[index])
            modelos_t.push(modelos[index]
            )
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
                     // console.log(results,modelos_t)
         // let li=document.createElement("li");
         // li.textContent=results[i];
         let li=document.createElement("li");
         li.textContent=results[i];
         li.id=i;
 

         document.getElementById("resultados").appendChild(li)
         li.onclick = function(i) {
                  // alert(`¡Click detectado! ${i.target.id}`);
                  document.getElementById("adir_input").value=results[i.target.id];
                  modelo_elegido=modelos_t[i.target.id];
                  document.getElementById("resultados").style.display="none";
               };


         // li.id=modelos_t[i];
         
         //agregar al html el elemento lista junto con funcion de click para sobreescribir valor
         // document.getElementById("resultados").appendChild(li).addEventListener("click",()=>{
         //    console.log(i)
         //    document.getElementById("adir_input").value=results[i];
         //    modelo_elegido=modelos_t[i];
         //    document.getElementById("resultados").style.display="none";

         // })    
            
         
      }
   }
   })
}
function click_resultados(i){
     alert(`¡Click detectado! ${i}`);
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
}).then( id=>{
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
   tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION WHERE MATERIAL_ACTIVO=1 ORDER BY ID_MATERIAL; `})
   }).then(data=>{
       //descerealizar la promesa
      return data.json()
    }).then(respose=>{
       //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
   // inventario_bases=respose
   for (let index = 0; index < respose.length; index++) {
      //meter todos los datos de los materiales dentro de un array
      inventario_bases[respose[index].ID_MATERIAL]=respose[index]
      descripciones.push(respose[index].DESCRIPCION_MATERIAL);
      modelos.push(respose[index].MODELO)
   }
}else{
   modelos.push(respose.MODELO);
   descripciones.push(respose.DESCRIPCION_MATERIAL);
   inventario_bases[respose.ID_MATERIAL]=respose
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
         qr.push(respose[index].LINK_INFO)
      }
   }else{
      usuarios.push(parseInt(respose.N_NOMINA));
      usuarios_base.push(respose.LINK_INFO)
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

// ciclo para declarar los botones que disminuiran o aumentaran los productos
function value_change(text,value){
   for (let index = 0; index < tabla.children.length; index++) {
      var filas = tabla.children[index];
      let input=filas.querySelector(`[id='${value}']`);
         input.value=text
   }

}
function sum_rest(index){
      
      
      const filas = tabla.children[index];
      let Linea_input=filas.querySelector("#Linea_input");
      let Area_input=filas.querySelector("#Area_input");
      let valor_box_drop=filas.querySelector(".lista_puestos");
      if (index==0){
       
         
         Linea_input.addEventListener("change",()=>{
            console.log(Linea_input)
            value_change(Linea_input.value,"Linea_input")
         })
         Area_input.addEventListener("change",()=>{
            console.log(Linea_input)
            value_change(Area_input.value,"Area_input")
         })
      }else{
         Linea_input.value=tabla.children[0].querySelector("#Linea_input").value
         Area_input.value=tabla.children[0].querySelector("#Area_input").value
         filas.querySelector(".button_puesto").textContent=tabla.children[0].querySelector(".button_puesto").textContent

      }
      //Definir el numero de el input
      input_unidad=filas.querySelector(".numero_unidad");
      var valor_input=parseInt(input_unidad.value)
     
      valor_box_drop.addEventListener("click",(event)=>{
         console.log(event)
         let valor_puesto=event.target.textContent;
         console.log(filas)
         filas.querySelector(".button_puesto").textContent=valor_puesto
         if (index==0){
            for (let index = 0; index < tabla.children.length; index++) {
               let filas = tabla.children[index];
             filas.querySelector(".button_puesto").textContent=valor_puesto
            }
         }
        })
      input_unidad.addEventListener("change",(events )=>{
         // evento para determinar si es valido el numero de unidades y sumarlas al resultado final
         if (parseFloat(filas.querySelector(".numero_unidad").value)>0){
            N_piezas=N_piezas-valor_input+parseFloat(filas.querySelector(".numero_unidad").value);
            form.querySelector(".valorp").innerHTML=N_piezas;
            valor_input=parseFloat(filas.querySelector(".numero_unidad").value);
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

var cancelButton_añadir = document.getElementById("cancel_añadir");
   // var añadirDialog = document.getElementById("añadirDialog");
   var añadirButton = document.getElementById("conf_Prod");

   //añadir fila al dar click en añadir
   añadirButton.addEventListener("click",(event)=>{
     
      let valor_elegido=document.getElementById("adir_input").value;
      
      console.log(event);
      //limpiar el valor de eleccion de material cuando se confirma
      document.getElementById("resultados").style.display="none";
      document.getElementById("adir_input").value="";
     console.log( inventario_bases)
   //   let indice = descripciones.indexOf(valor_elegido);
   //   let modelo_f;
      // if(!modelo_elegido){
      //    modelo_f=modelos[indice]
      // }else{
      //    modelo_f=modelo_elegido;
      // }
      // for (let i = 0; i < inventario_bases.length; i++) {
         for( let i in inventario_bases){
         //buscar el material escrito en el inventario
         if(inventario_bases[i].DESCRIPCION_MATERIAL==valor_elegido && inventario_bases[i].MODELO==modelo_elegido ){
            console.log("gola")
            try{
               //Crear la fila donde se escribira el inventario que se eligio
               var añadir=document.createElement("tr");
               añadir.innerHTML=crear_Tabla(inventario_bases[i]);
               tabla.append(añadir);
               N_piezas++;
               //inicializar la funcionalidad de los botones
               sum_rest(tabla.children.length-1)
               console.log(document.body.scrollHeight)
               //Segun las filas que se vayan agregando se coloca la vista al final
               window.scrollTo(0, document.body.scrollHeight);
              

            }catch(error){
               console.log(error)
            }
            //Quitar el focus del boton
            añadirButton.blur();
            return;
         }
         console.log(valor_elegido,inventario_bases[i].DESCRIPCION_MATERIAL )
      }
      alert("Inventario no encontrado");
      añadirButton.blur();
   })
 
   //mostrar el modal de el boton añadir
   boton_añadir.addEventListener("click",()=>{
      // $('#adir_input').focus();
      // console.log(document.querySelector("#adir_input"))
    boton_añadir.blur();
    
      // añadirDialog.showModal();
   })
   var salidaButton = document.getElementById("conf_S");
   //modal para ingresar usuario
   var updateButton = document.querySelector(".confirmarSalida");
   var cancelButton = document.getElementById("cancel");
   // var favDialog = document.getElementById("favDialog");

   // modal de los usuarios
   updateButton.addEventListener("click", function (event) {
      updateButton.blur();
      for (let i = 0; i < tabla.children.length; i++) {
         //verificar si los inputs estan vacios
         let filas = tabla.children[i];
         let texto=tabla.children[i].children;
         let valor_linea=texto[5].children[0].value;
         let valor_proyecto=texto[6].children[0].querySelector(".button_puesto").textContent
         let valor_area=texto[7].children[0].value
         let valor_unidades=texto[8].querySelector(".numero_unidad").value
         let id_fila=parseInt(filas.querySelector(".id_material_ob").id);
       
          valor_unidades=parseFloat(valor_unidades);
//verificar si el valor actual es mayor que el requerido
       if (valor_unidades>inventario_bases[id_fila].STOCK_ACTUAL){
         alert("Numero insuficiente de material");
         document.querySelector("#conf_S").disabled=true
         return;
         }
         //Si cualquier valor es vacio se envia una alerta
      if (valor_linea==""){
         break ;
      }
      console.log(valor_proyecto)
      if (valor_proyecto=="Proyecto"){
         break ;
      } if (valor_area==""){
         break ;
      }
      if(i==tabla.children.length-1){
         // favDialog.showModal();
         document.querySelector("#conf_S").disabled=false
         return;
      }
      }
     document.querySelector("#conf_S").disabled=true
      alert("Rellene todos los campos")
      
   });
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      form.blur();
      // añadirDialog.close();
    });
   // Cerrar el modal
   cancelButton.addEventListener("click", function () {
      form.blur();
   //   favDialog.close();
   //   añadirDialog.close();
   });
   function intercambiarMayusculasMinusculas(texto) {
      let resultado = '';
      for (let i = 0; i < texto.length; i++) {
        let caracter = texto[i];
        if (caracter === caracter.toUpperCase()) {
          resultado += caracter.toLowerCase();
        } else {
          resultado += caracter.toUpperCase();
        }
      }
      return resultado;
    }
   async function Salidas_subir(ind,i) {
    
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
         .then(async id=>{
             //por cada material se seleccionan sus datos
             let filas = tabla.children[ind];
            let id_fila=parseInt(filas.querySelector(".id_material_ob").id);
            //  id_fila=id_fila % 1000000;
             let texto=tabla.children[ind].children;
          let valor_unidades=texto[8].querySelector(".numero_unidad").value;
          valor_unidades=parseFloat(valor_unidades)
          //Se guarda el nuevo valor de los materiales
 
          console.log("Este es mi id ",id_fila,"inventario :",inventario_bases[id_fila].STOCK_ACTUAL )
          inventario_bases[id_fila].STOCK_ACTUAL=((inventario_bases[id_fila].STOCK_ACTUAL)-valor_unidades)
          inventario_bases[id_fila].STOCK_ACTUAL.toFixed(2);
          console.log(texto)
            //Subir la salida de los datos y actualizar el producto
            let mayuscula=texto[5].children[0].value;
            let mayuscula2=texto[6].children[0].querySelector(".button_puesto").textContent;
            let mayuscula3=texto[7].children[0].value;
            // Se espera la insersion de los datos
          await  fetch("./php/subir_datos.php", {
                method: "POST",
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                   },     
                 body: JSON.stringify({ ID_ADMIN:id,consulta:`
                  INSERT INTO tb_pedido_salida(ID_ADMIN,ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO,
                   AREA_SOLICITANTE, LINEA, PROYECTO) VALUES (${id},${usuarios_base[i].ID_USUARIO},${inventario_bases[id_fila].ID_MATERIAL},
                   :a,${valor_unidades}, ${inventario_bases[id_fila].COSTO_UNITARIO*valor_unidades},'${mayuscula3.toUpperCase()}','${mayuscula.toUpperCase()}','${mayuscula2.toUpperCase()}')
        `,actualizar:`UPDATE tb_material SET STOCK_ACTUAL=${inventario_bases[id_fila].STOCK_ACTUAL} WHERE ID_MATERIAL=${inventario_bases[id_fila].ID_MATERIAL};
        `})
            }).then(()=>{
               alert("Se actualizo el material favor de revisar los datos");
            })
            //Se actualiza el valor de las piezas de salida
   let numero=filas.querySelector(".numero_unidad").value;
   N_piezas=N_piezas-numero;
   //colocar el valor final de las piezas
   //Si el punto de reorden supera el stock se inserta un reporte
   if(inventario_bases[id_fila].PUNTO_REORDEN >= inventario_bases[id_fila].STOCK_ACTUAL){
   var b= await fetch("./php/subir_datos.php", {
         method: "POST",
         headers: {
             'Accept': 'application/json',
             'Content-Type': 'application/json'
            },     
          body: JSON.stringify({ ID_ADMIN:id,actualizar:false,
            consulta:`INSERT INTO tb_reporte_maximos_min( ID_ADMIN, ID_MES, ID_MATERIAL, RAZON) VALUES (${id},:a,${inventario_bases[id_fila].ID_MATERIAL}, 'Minimo');
 `})
     }).then(async p=>{
      window.alert("Minimo alcanzado de "+ inventario_bases[id_fila].DESCRIPCION_MATERIAL)
     })
   }
   form.querySelector(".valorp").innerHTML=N_piezas;
   // Se van eliminando las filas que se completaron
   filas.remove();
   window.alert("Salida registrada correctamente ID " + id_fila);
            })
         
   }
   document.querySelector("#user_input").addEventListener("keydown",(event)=>{
      let nombre_eleccion=document.getElementById("user_input").value;

      // console.log(nombre_eleccion.toUpperCase())
       if (event.key === 'Enter' &&  salidaButton.disabled==false){
         let nombre_eleccion=document.getElementById("user_input").value;
         document.getElementById("user_input").value="";
         
         for (let i = 0; i < usuarios_base.length; i++) {
            //Verificar que el usuario elegido exista
            if(usuarios_base[i].N_NOMINA==nombre_eleccion || usuarios_base[i].LINK_INFO==nombre_eleccion || usuarios_base[i].LINK_INFO ==intercambiarMayusculasMinusculas(nombre_eleccion)){
               try{
                  for (let ind = tabla.children.length-1; ind >=0 ; ind--) {
                     // Se llama a la funcion que sube cada valor de fila
                      Salidas_subir(ind,i);
                      }    
            
            }catch(error){
            console.log(error)
            alert(error)
         }
         let dialogo_usuario=document.querySelector("#favDialog").classList.remove('show');
         document.body.classList.remove('modal-open');
         document.querySelector('.modal-backdrop').remove();
        
         return;
         }
       
      }
        alert("Usuario no registrado");
        let dialogo_usuario=document.querySelector("#favDialog").classList.remove('show');
        document.body.classList.remove('modal-open');
        document.querySelector('.modal-backdrop').remove();
      
       }
   })

   //Al clickear el boton de salida
   salidaButton.addEventListener("click",()=>{


      let nombre_eleccion=document.getElementById("user_input").value;
      document.getElementById("user_input").value="";

      for (let i = 0; i < usuarios_base.length; i++) {
         //Verificar que el usuario elegido exista
         // console.log(usuarios_base[i].N_NOMINA==nombre_eleccion , usuarios_base[i].LINK_INFO,nombre_eleccion , usuarios_base[i].LINK_INFO ,intercambiarMayusculasMinusculas(nombre_eleccion))
         if((usuarios_base[i].N_NOMINA==nombre_eleccion || usuarios_base[i].LINK_INFO==nombre_eleccion || usuarios_base[i].LINK_INFO ==intercambiarMayusculasMinusculas(nombre_eleccion)) && nombre_eleccion!=""){
            
            try{
               for (let ind = tabla.children.length-1; ind >=0 ; ind--) {
                  // Se llama a la funcion que sube cada valor de fila
                   Salidas_subir(ind,i);
                   }    
         
         }catch(error){
         console.log(error)
         alert(error)
      }
      return;
      }
   }
     alert("Usuario no registrado");
    })
//   var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal
//   window.onclick = function(event) {
  
//    if (event.target == añadirDialog||event.target==favDialog || event.target==  ayudaDialog) {
//    añadirDialog.close();
//    favDialog.close();
//    ayudaDialog.close();
//    }
//    if (event.target!=imagen_menu){
//         barra.style.display="none"
//    }

// }
// Verifica si se regreso a la pagina en lugar de ingresar
codigo_barras='';
window.addEventListener('pageshow', (event) => {
   if (event.persisted) {
       window.location.href = 'index.html';
   }})
   // Guarda cuando se presiona cualquier tecla
   form.addEventListener('keydown', (event) => {
      // console.log(document.activeElement,document.querySelector("#user_input"))
    // Si enter
      if (event.key === 'Enter' && codigo_barras!=='' && document.activeElement!= document.querySelector("#user_input")) {
            console.log(codigo_barras)
            //Si es un valor null retorna valor de escaner invalido
            if (codigo_barras.toString()=="NaN" ||codigo_barras<0 ||parseInt(codigo_barras).toString()=="NaN"){
               codigo_barras="";
               alert("Valor de escaner invalido");
               return
            }
            let division_codigo=parseInt(codigo_barras)
            let valor_codigo=inventario_bases[division_codigo]
            // Si es un valor numerico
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
               window.scrollTo(0, document.body.scrollHeight);
               }catch(error){
                  console.log(error)
               }
               codigo_barras="";
               return;
            }
         alert("Inventario no encontrado");
        codigo_barras="";
     }
     // Si es Enter el valor guardando se reinicia
     if(codigo_barras==="Enter"){
      codigo_barras=""
     }
     //Si es shift no guarda nada
     if(event.key!=="Shift"){
      codigo_barras+=event.key
     }
     
   })
   //Abrir el cuadro de ayuda
   var boton_ayuda=document.querySelector(".ayuda_button");

   var ayudaDialog = document.getElementById("ayuda_dialog");
    ayudaDialog.addEventListener("hidden.bs.modal",()=>{
      console.log("s")
      boton_ayuda.blur();
      // ayudaDialog.showModal();
   })