const form = document.querySelector("body");
//modificar productos

// const menu= form.querySelector(".menu_operaciones");
// const barra= menu.querySelector(".barra_operaciones");
var tabla=form.querySelector(".tabla_cuerpo");
var N_piezas=0;
focus(form);
var descripciones=[];
var modelos=[];
var modelo_elegido;
const input_busqueda=form.querySelector(".input_actualizar");
input_busqueda_usuario=form.querySelector(".input_actualizar_user");
//Declarar arrays con los datos

var inventario_bases={};
var usuarios=[];
var usuarios_base=[];
var ubicaciones_base=[];

//Se declaran las variables con los links a la api de banxico
const url_dolar = 'https://www.banxico.org.mx/SieAPIRest/service/v1/series/SF43718/datos/oportuno?token=5108944dd57ac6db86388c8a482e62434169080aaa9bb256400416f0b755d2df';
    const url_euro = 'https://www.banxico.org.mx/SieAPIRest/service/v1/series/SF57923/datos/oportuno?token=5108944dd57ac6db86388c8a482e62434169080aaa9bb256400416f0b755d2df';
  //Fetch para consultar valor
    fetch(url_dolar)
        .then(response => response.json())
        .then(data => {
          // Se separa el valor y se coloca en la vista
            const resultados = data.bmx.series;
            form.querySelector(".USD").value=(1/resultados[0].datos[0].dato).toFixed(3);
         
            console.log(resultados[0].datos[0].dato)         
        })
        // Fetch para consultar valor
       fetch(url_euro)

        .then(response => response.json())

        .then(data => {
             // Se separa el valor y se coloca en la vista
            const resultados = data.bmx.series;
            form.querySelector(".EUR").value=(1/resultados[0].datos[0].dato).toFixed(3);
            console.log(resultados[0].datos[0].dato)         
        }).catch(error=>
        {
     console.log(error)
        })



//agregar filas a los estantes
 function crear_Tabla(tabla_in,seleccion){
// Se obtiene el costo de el valor seleccionado
    let costo_imprimir=parseFloat(tabla_in.COSTO_UNITARIO);
    let Monedas = ['MXN','EUR', 'USD'];
    try{
      //Si no hay valores de dolar y euro en la vista se recarga
      var numero_dolar=parseFloat(form.querySelector(".USD").value).toFixed(3);
      var numero_euro=parseFloat(form.querySelector(".EUR").value).toFixed(3);
      if (numero_dolar.toString()=="NaN" || numero_dolar<0 ||numero_euro.toString()=="NaN" || numero_euro<0){
         alert("Ingrese valor de dolar y euros");
         location.reload()
      }
      
  //Se obtiene el tipo de moneda que no se eligio
 Monedas= Monedas.filter(moneda => moneda != seleccion);
 
 console.log(numero_dolar,numero_euro,costo_imprimir)
 //Segun la eleccion se convierte el dinero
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
    <td id="${tabla_in.ID_MATERIAL}" class="id_material_ob texto_con_espacios">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td class="texto_con_espacios">${tabla_in.MARCA}</td>
    <td class="texto_con_espacios">${tabla_in.MODELO}</td>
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
            <td><input type="text"  class="inputs_datos" placeholder="Ingrese el RFQ" value="N/A"></td>
            <td class="Unidades" id="1">
                 <button class="button_menos btn btn-danger"><p>-</p></button>
                 <input type="number" value="1" min="1" class="numero_unidad" id="${tabla_in.COSTO_UNITARIO}">
                 <button class="button_mas btn btn-primary"><p>+</p></button>
             </td>
             <td class="eliminar_P"><button class="button_eliminar btn btn-outline-danger"><p>X</p></button></td>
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
      let modelos_t=[];
      //Ciclo para añadir los elementos que incluyan lo que se escriba
      for (let index = 0; index < descripciones.length; index++) {
         if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) || modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase()) ){
            results.push(descripciones[index]);
            modelos_t.push(modelos[index])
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
         li.id=i;
         // dic_lista_select[i]=[results[i],modelos_t[i]];

         document.getElementById("resultados").appendChild(li)
         li.onclick = function(i) {
                  // alert(`¡Click detectado! ${i.target.id}`);
                  document.getElementById("adir_input").value=results[i.target.id];
                  // console.log(results[i.target.id],modelos_t[i.target.id])
                  modelo_elegido=modelos_t[i.target.id];
                  document.getElementById("resultados").style.display="none";
               };
         
      }
   }
   })
}
const select_ubicacion=document.querySelector(".select_ubicacion");
//verificar que hay sesion iniciada
verificar_sesion_activa().then(async ({ID,almacen,privilegios})=>{
   if(privilegios==2 || privilegios==3){
         location.href="./menu_principal.html"
   }
  let id=ID

    let separar_almacen=almacen.split(",");
      let promesas= separar_almacen.map(async element => {
 let resul= await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MARCA,MODELO,COSTO_UNITARIO,STOCK_ACTUAL,STOCK_MAXIMO,tb_ubicacion.ID_UBICACION,tb_ubicacion.NIVEL_ESTANTE,tb_ubicacion.LETRA_ESTANTE,tb_ubicacion.NUMERO_ESTANTE
FROM 
   tb_material
INNER JOIN 
   tb_ubicacion ON tb_material.ID_UBICACION = tb_ubicacion.ID_UBICACION WHERE MATERIAL_ACTIVO=1 
   and ID_ALMACEN=${element} ORDER BY ID_MATERIAL;`})
   return resul;
})

let respose=[];

Promise.all(promesas).then((resultado)=>{
   for (let index = 0; index < separar_almacen.length; index++) {
  respose=respose.concat(resultado[index])
}
 
console.log(respose)
  

if (respose.length){
   // inventario_bases=respose
   for (let index = 0; index < respose.length; index++) {
      //meter todos los datos de los materiales dentro de un array
      inventario_bases[respose[index].ID_MATERIAL]=respose[index]
      descripciones.push(respose[index].DESCRIPCION_MATERIAL);
      modelos.push(respose[index].MODELO);
   }
}else{
   descripciones.push(respose.DESCRIPCION_MATERIAL);
   inventario_bases[respose.ID_MATERIAL]=respose
   modelos.push(respose.MODELO);
}
})
//funcinalidad de elegir datos segun lo que se escriba
agregar_lista()
  Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
SELECT * FROM tb_ubicacion ORDER BY NUMERO_ESTANTE,LETRA_ESTANTE,NIVEL_ESTANTE;
`}).then(respose=>{
          //si es array se hace con ciclo y si no, solo se llama la primera
   console.log(respose)
   if (respose.length){
      for (let index = 0; index < respose.length; index++) {
         //meter todos los datos de los materiales dentro de un array
         ubicaciones_base.push({ID_UBICACION:respose[index].ID_UBICACION,NOMBRE:"Est "+respose[index].NUMERO_ESTANTE+" / "+respose[index].LETRA_ESTANTE+respose[index].NIVEL_ESTANTE})
         let añadir_ub=document.createElement("option");
           // Se añaden las ubicaciones a una lista
               añadir_ub.innerHTML="Est "+respose[index].NUMERO_ESTANTE+" / "+respose[index].LETRA_ESTANTE+respose[index].NIVEL_ESTANTE;
               añadir_ub.id=respose[index].ID_UBICACION
               select_ubicacion.append(añadir_ub);
      }
   }else{
//meter todos los datos de los materiales dentro de un array
      ubicaciones_base.push({ID_UBICACION:respose.ID_UBICACION,NOMBRE:"Est "+respose.NUMERO_ESTANTE+" / "+respose.LETRA_ESTANTE+respose.NIVEL_ESTANTE})
      let añadir_ub=document.createElement("option");
            // Se añaden las ubicaciones a una lista
      añadir_ub.innerHTML="Est "+respose.NUMERO_ESTANTE+" / "+respose.LETRA_ESTANTE+respose.NIVEL_ESTANTE;
      añadir_ub.id=respose.ID_UBICACION
      select_ubicacion.append(añadir_ub);
   }
})     
})


// Evento que revela el menu desplegable de pestañas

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
var cancelButton_añadir = document.getElementById("cancel_anadir");
   
    var boton_crear_reporte=document.getElementById("Entrada")
//modal para generar ajuste
   boton_crear_reporte.addEventListener("click",()=>{
      boton_crear_reporte.blur();
    
   })
   //cancelar modal añadir
   cancelButton_añadir.addEventListener("click", function () {
      cancelButton_añadir.blur();
     
    });
    //recargar la pagina al realizar el cambio del modal
   var reporteButton = document.getElementById("conf_Prod");
   async function realizar_subidas(numero_dolar,numero_euro,ind){
   //Verificar de nuevo la sesion
  await verificar_sesion_activa().then(async ({ID,almacen})=>{
      //Se seleccionan los valores
      let id=ID;
      let filas = tabla.children[ind];
      let texto=tabla.children[ind].children;
      let valor_unidades=texto[8].querySelector(".numero_unidad").value;
      valor_unidades=parseFloat(valor_unidades)
      let id_fila=parseInt(filas.querySelector(".id_material_ob").id);
      // Se selecciona el id de la fila, dividiendo entre 1 millon
      //id_fila=id_fila % 1000000;
      let moneda_material=filas.querySelector(".valores_moneda").selectedOptions[0].textContent;
      let valor_unitario_selec=parseFloat(texto[6].children[0].value);
    
      console.log(moneda_material)
      //Segun la moneda se convierte el resultado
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
      // console.log (id_fila);
      // let seleccion_Valor=valor_unitario_selec;
   //Se guarda el nuevo valor de los materiales
   let unidades_Guardadas=parseFloat( inventario_bases[id_fila].STOCK_ACTUAL);
   console.log("Este es mi id ",id_fila,"inventario :",inventario_bases[id_fila].STOCK_ACTUAL )
   inventario_bases[id_fila].STOCK_ACTUAL=parseFloat(inventario_bases[id_fila].STOCK_ACTUAL)+valor_unidades
   // console.log(inventario_bases[id_fila].STOCK_ACTUAL )
   inventario_bases[id_fila].STOCK_ACTUAL.toFixed(2);
   // console.log(inventario_bases[id_fila].STOCK_ACTUAL )
  //Se hace una media del valor unitario con el nuevo
   let Costo_guardado=parseFloat(inventario_bases[id_fila].COSTO_UNITARIO);
   let desface=0;
    
   
         desface=valor_unitario_selec - Costo_guardado;
         desface=desface*unidades_Guardadas;
         if((parseFloat(valor_unitario_selec)*valor_unidades)+desface>=0){
            await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:`

            INSERT INTO tb_pedido_entrada(ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA,
             PROVEEDOR, RFQ) VALUES (${id},${inventario_bases[id_fila].ID_MATERIAL},
             :a,${valor_unidades}, ${(parseFloat(valor_unitario_selec)*valor_unidades)+desface },'${texto[5].children[0].value}','${texto[7].children[0].value}')
  `,actualizar:`UPDATE tb_material SET STOCK_ACTUAL=${inventario_bases[id_fila].STOCK_ACTUAL},COSTO_UNITARIO=${valor_unitario_selec} WHERE ID_MATERIAL=${inventario_bases[id_fila].ID_MATERIAL};
  `}).then(async ()=>{
         console.log("Se registro");
      }).catch((error)=>console.log(error))
         }
         else{
            await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,actualizar:`
                     UPDATE tb_material SET STOCK_ACTUAL=${inventario_bases[id_fila].STOCK_ACTUAL},COSTO_UNITARIO=${valor_unitario_selec} WHERE ID_MATERIAL=${inventario_bases[id_fila].ID_MATERIAL};
                     `,consulta:`
                     INSERT INTO tb_pedido_salida(ID_ADMIN, ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO, AREA_SOLICITANTE, LINEA, PROYECTO, CONCEPTO_SALIDA) 
                     VALUES (${id},(SELECT ID_USUARIO FROM tb_usuario where N_NOMINA=1),${inventario_bases[id_fila].ID_MATERIAL},:a,0.00,${((parseFloat(valor_unitario_selec)*valor_unidades)+desface)*(-1)},'AJUSTE','OTRO','AJUSTE','Ajuste Salida')
                     `}).then(async data=>{
                        await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:`
                                 INSERT INTO tb_pedido_entrada(ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA,
                                 PROVEEDOR, RFQ, CONCEPTO) VALUES (${id},${inventario_bases[id_fila].ID_MATERIAL},
                                 :a,${valor_unidades}, 0.00,'${texto[5].children[0].value}','${texto[7].children[0].value}','Entrada costo negativo')
                     `,actualizar:false
                     } ).then(async ()=>{
                              console.log("Se registro");
                           }).catch((error)=>console.log(error))

               // Recargar el modal
              console.log(data)
            // document.querySelector(".modal-content").reset();
            // modal.style.display = "none";
            // location.reload();
          })
         }
         await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`DELETE FROM tb_correo_rfq WHERE ID_MATERIAL=${inventario_bases[id_fila].ID_MATERIAL};
  `}).then(async ()=>{
         console.log("Se registro");
      })

         // valor_unitario_selec=(((valor_unitario_selec*valor_unidades)+(Costo_guardado*unidades_Guardadas))/(valor_unidades+unidades_Guardadas)).toFixed(3);
         // console.log(valor_unitario_selec);
      //Subir la salida de los datos y actualizar el producto
       
let numero=filas.querySelector(".numero_unidad").value;
N_piezas=N_piezas-numero;
//colocar el valor final de las piezas
form.querySelector(".valorp").innerHTML=N_piezas;
//Si el stock actual es mayor que el maximo se genera reporte
if(inventario_bases[id_fila].STOCK_MAXIMO < inventario_bases[id_fila].STOCK_ACTUAL){
var a= await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,actualizar:false,
      consulta:`INSERT INTO tb_reporte_maximos_min( ID_ADMIN, ID_MES, ID_MATERIAL, RAZON) VALUES (${id},:a,${inventario_bases[id_fila].ID_MATERIAL}, 'Maximo');
`}).then( p=>{
// window.alert("Maximo alcanzado de "+ inventario_bases[id_fila].DESCRIPCION_MATERIAL)
}) 
         .catch(()=>{alert("Error al subir la entrada de los datos")});

}//Se remueve la fila y se genera la alerta si todo ocurre correctamente
// window.alert("Entrada registrada exitosamente de " +inventario_bases[id_fila].DESCRIPCION_MATERIAL)
console.log(a);
 filas.remove();
      })

   }
   reporteButton.addEventListener("click",()=>{
      //Quitar el focus
      reporteButton.blur()
    
      document.getElementById("adir_input").value="";
              // Se transforma el valor segun la moneda elegida
            try{
               try{
                  // Se convierte el valor de los euros y los dolares a float
               var numero_dolar=parseFloat(form.querySelector(".USD").value).toFixed(3);
               var numero_euro=parseFloat(form.querySelector(".EUR").value).toFixed(3);
              
                  // Si el numero no es valido se arroja una alerta
               if (numero_dolar.toString()=="NaN" || numero_dolar<0 ||numero_euro.toString()=="NaN" || numero_euro<0){
                  alert("Ingrese valor de dolar y euros");
                  return
               }

            }
            catch(error){
                alert("Ingrese valor de dolar y euros");
                  return
            }  
                for (let ind = tabla.children.length-1; ind >=0; ind--) {
                  //por cada material se seleccionan sus datos
                 realizar_subidas(numero_dolar,numero_euro,ind)
                    }
              
                     valor_height_tabla=30
                     data_tabla[0].style.height= valor_height_tabla+"vh";
            }
            catch(error){
               console.log(error)
               alert(error)
           }
      
   })

   var añadirButton = document.getElementById("Agregar");
   const data_tabla= document.getElementsByClassName("tabla");
   var valor_height_tabla=30;
   //funcionalidad del boton para añadir mas filas
   añadirButton.addEventListener("click",()=>{
      let valor_elegido=document.getElementById("adir_input").value;
      //limpiar el valor de eleccion de material cuando se confirma
      document.getElementById("resultados").style.display="none";
      document.getElementById("adir_input").value="";
      // let indice = descripciones.indexOf(valor_elegido);
      // let modelo_f;
      // if(!modelo_elegido){
      //    modelo_f=modelos[indice]
      // }else{
      //    modelo_f=modelo_elegido;
      // }
      // for (let i = 0; i < inventario_bases.length; i++) {
         for( let i in inventario_bases){
         //buscar el material escrito en el inventario
         // if(inventario_bases[i].DESCRIPCION_MATERIAL==valor_elegido){
            if(inventario_bases[i].DESCRIPCION_MATERIAL==valor_elegido && inventario_bases[i].MODELO==modelo_elegido ){
            try{
               //Crear la fila donde se escribira el inventario que se eligio
               var añadir=document.createElement("tr");
               let moneda_elegida=document.querySelector(".valores_moneda_in")
               console.log(moneda_elegida.selectedOptions[0].textContent
               )
               // Crear fila para añadir a la tabla
               añadir.innerHTML=crear_Tabla(inventario_bases[i],moneda_elegida.selectedOptions[0].textContent);

               tabla.append(añadir);
               try{
                  //Se verifica que el numero del valor sea valido
                  var numero_s=parseInt(form.querySelector(".numero_ajus").value);
                  if (numero_s.toString()=="NaN" || numero_s<1){
                     window.reload()
                  }
                  }catch(error){
                     location.reload()
                  }

                  //Se agrega el valor al elemento final de la tabla 
            tabla.children[tabla.children.length-1].querySelector(".numero_unidad").value=numero_s;
         N_piezas=N_piezas+numero_s;
         // Se agrega la funcionalidad de sumar y restar
         sum_rest(tabla.children.length-1);
         tabla_responsiva(tabla)
         //Se posiciona al final de la pagina
        window.scrollTo(0, document.body.scrollHeight);
        console.log(data_tabla)
        if(valor_height_tabla<70){
             valor_height_tabla+=10
             data_tabla[0].style.height= valor_height_tabla+"vh";
        }
       
            }catch(error){
               console.log(error)
            }
           
            return;
         }
         console.log(valor_elegido,inventario_bases[i].DESCRIPCION_MATERIAL )
      }
      alert("Inventario no encontrado");
    
   })


   

var modal = document.getElementById("Entrada_form");

// Boton que abre el modar
var nuevo_p =document.getElementById("Nuevo_producto");

// span que cierra el modal
var span = document.getElementsByClassName("close")[0];

// abrir el modal cuando se clickee
nuevo_p.onclick = function() {
   nuevo_p.blur()
modal.style.display = "block";
}

// Ir al index cuando se retorna a la pagina
   codigo_barras='';
// Al clickear una tecla
   form.addEventListener('keydown', (event) => {
    //Si la tecla es enter
      if (event.key === 'Enter' && codigo_barras!=='') {
            console.log(codigo_barras)
            //Verificar si no es un valor nulo
            if (codigo_barras.toString()=="NaN" ||codigo_barras<0 ||parseInt(codigo_barras).toString()=="NaN"){
               codigo_barras="";
               alert("Valor de escaner invalido");
               return
            }
        
            let division_codigo=parseInt(codigo_barras)  ;
            let valor_codigo=inventario_bases[division_codigo]
            // Si es un numero valido
            if(valor_codigo){
               console.log(valor_codigo)
               try{
                  //Crear la fila donde se escribira el inventario que se eligio
                  var añadir=document.createElement("tr");
                  let moneda_elegida=document.querySelector(".valores_moneda_in")
                  console.log(moneda_elegida.selectedOptions[0].textContent
                  )
                  // Crear fila para añadir a la tabla
                  añadir.innerHTML=crear_Tabla(valor_codigo,moneda_elegida.selectedOptions[0].textContent);
              
                  tabla.append(añadir);
                  //Si el numero de piezas no es un numero recargar la pagina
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
                     // Crear funcionalidad botones
                     sum_rest(tabla.children.length-1);
                     window.scrollTo(0, document.body.scrollHeight);
                        if(valor_height_tabla<70){
                              valor_height_tabla+=10
                              data_tabla[0].style.height= valor_height_tabla+"vh";
                        }
               }catch(error){
                  console.log(error)
               }
               codigo_barras="";
               return;
            }
         alert("Inventario no encontrado");
        codigo_barras="";
     }
     // Si es enter se coloca la siguiente tecla
     if(codigo_barras==="Enter"){
      codigo_barras=""
     }
     //Si es shift no se coloca nada
     if(event.key!=="Shift"){
      codigo_barras+=event.key
     }
     
   })
   var updateButton_nuevo = document.getElementById("anadir_nuevo");
   var cancelButton_nuevo = document.getElementById("cancel_nuevo");
   var form_sel=document.querySelector(".modal-content");
   const campos_req=form.querySelectorAll('[required]')
   var selector_refaccion=document.querySelector(".refaccion_lista");
   var selector_cricticidad=document.querySelector(".cricticidad_lista");
   var selector_unidad=document.querySelector(".unidad_lista");
   selector_refaccion.addEventListener("click",(event)=>{
      
      let valor_puesto=event.target.textContent;
      document.querySelector("#Refaccion").textContent=valor_puesto;
     })
     selector_cricticidad.addEventListener("click",(event)=>{
      
      let valor_puesto=event.target.textContent;
      document.querySelector("#Cricticidad").textContent=valor_puesto;
      document.querySelector("#Cricticidad").style.backgroundColor=event.target.style.backgroundColor
     })
     selector_unidad.addEventListener("click",(event)=>{
      
      let valor_puesto=event.target.textContent;
      document.querySelector("#Unidad").textContent=valor_puesto;
     })
  const dropdown_almacen=document.querySelector(".button_drop_almacen");

var lista_drop_almacen=document.querySelector(".lista_drop_almacen");
lista_drop_almacen.addEventListener("click",(event)=>{
    let valor_puesto=event.target.textContent;
    dropdown_almacen.textContent=valor_puesto
    dropdown_almacen.id=event.target.id
   })
    updateButton_nuevo.addEventListener("click", function (event) {
      // Se pierde el focus
      updateButton_nuevo.blur()
      let values_campos=[]

      for (let index = 0; index < campos_req.length; index++) {
         // Si algun campo no esta llenado salta una alerta
         if(!campos_req[0].value){
            alert("Agregue descripcion del producto")
            event.preventDefault();

            return;
         }
         if(dropdown_almacen.textContent==""){
            alert("Ingrese el almacen");
            return;
         }
         var valor_refacciones=document.querySelector("#Refaccion").textContent;
         var valor_cricticidad=document.querySelector("#Cricticidad").textContent;
         var valor_unidad=document.querySelector("#Unidad").textContent;
         // Cuando la clase sea esta se agrega su id
         if(campos_req[index].className =="Input_fomulario select_ubicacion"){
            values_campos.push(campos_req[index].selectedOptions[0].id)
         }
         else{//El valor del campo
            values_campos.push(campos_req[index].value)
         }
         // let costo_un_entrada=parseFloat(document.querySelector());
       
      }
      let entrada_moneda=document.querySelector(".valores_moneda_entrada");
      let contenido_moneda=entrada_moneda.selectedOptions[0].textContent
  
 try{
   //Si no hay valores de dolar y euro en la vista se recarga
   var numero_dolar=parseFloat(form.querySelector(".USD").value).toFixed(3);
   var numero_euro=parseFloat(form.querySelector(".EUR").value).toFixed(3);
   if (numero_dolar.toString()=="NaN" || numero_dolar<0 ||numero_euro.toString()=="NaN" || numero_euro<0){
      alert("Ingrese valor de dolar y euros");
      location.reload()
   }

//Segun la eleccion se convierte el dinero
switch (contenido_moneda) {
case "USD":
   // values_campos[12]=parseFloat(values_campos[12])
   console.log(values_campos)
   values_campos[12]=(parseFloat(values_campos[12])/numero_dolar).toFixed(3);
   console.log(values_campos)
   break;
   case "MXN":
   
   break;
   case "EUR":

        values_campos[12]=(parseFloat(values_campos[12])/numero_euro).toFixed(3);
   break;
   // 5108944dd57ac6db86388c8a482e62434169080aaa9bb256400416f0b755d2df
}
 }catch(error){
 alert("inserte valores de conversion");
 location.reload()
 }
      // console.log(values_campos)
     verificar_sesion_activa().then(({ID,almacen})=>{
      let id=ID
      Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
               INSERT INTO tb_material(ID_UBICACION, DESCRIPCION_MATERIAL, MARCA,MODELO, TIPO_REFACCION, CLIENTE, TIEMPO_ENTREGA, CRICTICIDAD, STOCK_ACTUAL, STOCK_MINIMO, PUNTO_REORDEN, STOCK_OPTIMO, STOCK_MAXIMO, UNIDAD_MATERIAL, COSTO_UNITARIO, CONSUMO_MES, TIEMPO_CONSUMO,ID_ALMACEN)
               VALUES (${values_campos[4]},'${values_campos[0].toUpperCase()}','${values_campos[1].toUpperCase()}','${values_campos[2].toUpperCase()}','${valor_refacciones}','${values_campos[5].toUpperCase()}',${values_campos[6]},'${valor_cricticidad}',${values_campos[7]},${values_campos[8]},${values_campos[9]},${values_campos[10]},${values_campos[11]},'${valor_unidad}',${values_campos[12]},${values_campos[13]},${values_campos[14]},${dropdown_almacen.id});`}).then(respose=>{
             //Seleccionar el material nuevo
      console.log(respose)
      Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`
              select ID_MATERIAL from tb_material WHERE MATERIAL_ACTIVO=1 order by ID_MATERIAL DESC limit 1;`}).then(respose=>{
         id_material_nuevo=respose
//Insertar el pedido del material nuevo
Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,actualizar:false,consulta:`INSERT INTO tb_pedido_entrada( ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ) 
                     VALUES (${id},${id_material_nuevo.ID_MATERIAL},:a,${values_campos[7]}, ${parseFloat(values_campos[12])*parseFloat(values_campos[7])},'${values_campos[3].toUpperCase()}','${values_campos[15]}');`}).then(()=>{
               // Recargar el modal
            alert("Datos subidos correctamente");
            // document.querySelector(".modal-content").reset();
            // modal.style.display = "none";
            location.reload();
      })
 
          })
   
         })
      })
    
// Reset al modal al cancelar
    });

    
var propiedad_almacen={};
almacenes().then((respose)=>{
if (respose.length){
 
for (let index = 0; index < respose.length; index++) {
  // propiedad_almacen["almacen"].push(respose[index].NOMBRE_ALMACEN);
  propiedad_almacen[respose[index].ID_ALMACEN]=respose[index].NOMBRE_ALMACEN;
  let lista_element=document.createElement("li");
            lista_element.className="dropdown-item";
            lista_element.id=respose[index]["ID_ALMACEN"];
            lista_element.innerHTML=respose[index]["NOMBRE_ALMACEN"];
            lista_drop_almacen.append(lista_element);
}

}
})
    //Cerrar el modal de agregar nuevo usuario
   //  cancelButton_nuevo.addEventListener("click", function () {
     
   //    document.querySelector(".modal-content").reset();
   //    modal.style.display = "none";
   //  });
    //mostrar la ayuda

   //  var boton_ayuda=document.querySelector(".ayuda_button");
   //  var ayudaDialog = document.getElementById("ayuda_dialog");
   //  boton_ayuda.addEventListener("click",()=>{
   //    boton_ayuda.blur();
   //    ayudaDialog.showModal();
   // })

//    UPDATE tb_material p
// INNER JOIN tb_material_copy r ON p.ID_MATERIAL = r.ID_MATERIAL
// SET p.ID_UBICACION = r.ID_UBICACION
