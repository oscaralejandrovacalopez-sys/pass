const form = document.querySelector("body");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
var consumibles=[]
const input_busqueda=form.querySelector(".input_actualizar");
var Btn_descargar=document.querySelector(".Btn_descargar button");
//Declarar arrays con los datos
var Editado=false;
var ubicaciones_base=[]
var ubicaciones_busqueda=[];
var id_tabla_mod=0;
var modelos=[];
var stock=[];
var sobrenombre=[];
var marca=[];
var inventario_bases=[];
var usuarios=[];
var usuarios_base=[];
var total_piezas=0;
var total_valor=0;
var total_material=0;
var info_temp=[];
var Cricticidad=[];
var contador_objetos_select=0;
var contador_piezas_select=0;
var contador_valor_select=0;
var tb_diccionario_tablas={};
var propiedad_almacen={};
var fecha_inicio=document.querySelector("#fecha_in");
const spinner = document.getElementById('spinner_d');
 const miModal = new bootstrap.Modal(document.getElementById('spinner'));

const fecha=new Date();
var año=fecha.getFullYear();
var mes=fecha.getMonth();
mes++
fecha_inicio.value=new Date(año-1,mes,1).toISOString().substring(0,10);
// var fecha_inicio_value=fecha_inicio.value.split("-");
const btn_calcular_stock=document.querySelector(".btn_calcular_stock")
btn_calcular_stock.addEventListener("click",()=>{
  calcular_stocks(fecha_inicio.value)
})
function calcular_stocks(fecha){
    spinner.style.animation = 'spin 2s linear infinite';
    miModal.show();
  console.log(fecha);

  let fechainicio=new Date(fecha);
  let fechafin = new Date();
  console.log(fechainicio,fechafin);
  let diferenciaMilisegundos = fechafin - fechainicio;
  let diasDiferencia = diferenciaMilisegundos / (1000 * 60 * 60 * 24);
  let fecha_inicio_value= fecha.split("-");
  console.log(diasDiferencia)
verificar_sesion_activa().then(async ({ID,almacen})=>{
    let id=ID
  let separar_almacen=almacen.split(",");
  let promesas= separar_almacen.map(async element => {
  let resul = await Query_obtener_t("./php/peticiones/actualizar_stocks.php",{ID_ADMIN:id,almacen:element,fecha:fecha,diasDiferencia:parseInt(diasDiferencia)})
          return resul;
  })
  Promise.all(promesas).then((resultado) => {
  console.log(resultado)
        }).then(()=>{
                     setTimeout(async () => {
                        spinner.style.animation = 'none';
                   miModal.hide()
                      }, 1000);
           alert("Stocks actualizados")
            location.reload()
        })
})

    //  TIEMPO EN DIAS Y CONSUMO_MES PIEZAS 

    // UPDATE tb_material SET PUNTO_REORDEN=ROUND((CONSUMO_MES/2)+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_OPTIMO=ROUND(CONSUMO_MES+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_MAXIMO=ROUND(STOCK_OPTIMO*1.2 ,0) ;
}
var diccionario_mod={}
// Funcion para obtener los numeros separados por comas
const dropdown_clientes=document.querySelector(".button_drop_clientes");
// const dropdown_criticos=document.querySelector(".button_drop_criticos");
const dropdown_almacen=document.querySelector(".button_drop_almacen"); 
const dropdown_consumo=document.querySelector(".button_drop_cons");
const dropdown_actu_stock=document.querySelector(".button_actu_stock");

var lista_drop_clientes=document.querySelector(".lista_drop_clientes");
var lista_drop_criticos=document.querySelector(".lista_drop_criticos");
var lista_drop_almacen=document.querySelector(".lista_drop_almacen");
var lista_drop_cons=document.querySelector(".consumibles_lista");
var calculo_stocks_buttons=document.querySelector(".calculo_stocks")

// Obtener lista de clientes para filtrar
Query_obtener_t("./php/query_general/obtener_tabla.php",{consulta:`SELECT * FROM tb_clientes order by ID_CLIENTES asc`}).then( respose=>{
        console.log(respose);
        // Agregar los clientes al dropdown
        if(respose){
           
            
         for (let index = 0; index < respose.length; index++) {
          
            let lista_element=document.createElement("li");
            
            lista_element.className="form-check";
            let input_element = document.createElement("input");
            input_element.className="form-check-input"
            input_element.type="checkbox"
            input_element.value=""
            input_element.id=respose[index]["CODIGO"]
            let label = document.createElement("label");
            label.className="form-check-label"
            label.textContent=respose[index]["NOMBRE_CLIENTE"]
            label.setAttribute("for",respose[index]["CODIGO"])
            input_element.setAttribute("onchange","Tabla_clientes()")
            lista_element.append(input_element)
            lista_element.append(label)
            // lista_element.id=respose[index]["CODIGO"];
            // lista_element.innerHTML=respose[index]["NOMBRE_CLIENTE"];
            lista_drop_clientes.append(lista_element);
//             <div class="form-check">
//   <input class="form-check-input" type="checkbox" value="" id="checkDefault">
//   <label class="form-check-label" for="checkDefault">
//     Default checkbox
//   </label>
// </div>
            
         } 
         let lista_checks = lista_drop_clientes.querySelectorAll(".form-check-input");
         lista_checks.forEach(element=>{
          element.checked=false;
         })
         console.log(lista_checks)
        
      }
    }
  )
// Al dar click en el dropdown se actualiza el valor de lo que se clickea
lista_drop_almacen.addEventListener("click",(event)=>{
    let valor_puesto=event.target.textContent;
    dropdown_almacen.textContent=valor_puesto
    dropdown_almacen.id=event.target.id
   })

// lista_drop_clientes.addEventListener("click",(event)=>{
//     // let valor_puesto=event.target.textContent;
//     // dropdown_clientes.textContent=valor_puesto
//     // dropdown_clientes.id=event.target.id
//     Tabla_clientes()
//    })
lista_drop_cons.addEventListener("click",(event)=>{
  let valor_puesto=event.target.textContent;
  dropdown_consumo.textContent=valor_puesto
  dropdown_consumo.id=event.target.id

})
calculo_stocks_buttons.addEventListener("click",(event)=>{
  let valor_puesto=event.target.textContent;
  dropdown_actu_stock.textContent=valor_puesto
  dropdown_actu_stock.id=event.target.id

})
   //Filtrar los clientes segun la seleccion de el dropdown
function Tabla_clientes(){
  let lista_ch_criticos=lista_drop_criticos.querySelectorAll(".form-check-input");
           let lista_checks = lista_drop_clientes.querySelectorAll(".form-check-input");
           let lista_buscador=[]
           let lista_bu_ch=[]
         lista_checks.forEach(element=>{
          if(element.checked==true){
              lista_buscador.push(element.id)
          }
         })
         lista_ch_criticos.forEach(element=>{
          if(element.checked==true){
            lista_bu_ch.push(element.id)
          }
         })
         console.log(lista_buscador)
         console.log(lista_bu_ch)
      if(!valor_indefinido(descripciones[0]))return
  let results=[]
  contador_objetos_select=0;
  contador_piezas_select=0;
 contador_valor_select=0;

  if(!lista_buscador.length && !lista_bu_ch.length){
    for (let index = 0; index < descripciones.length; index++) {
      results.push( inventario_bases[index])
      } 
    }else{
  for (let index = 0; index < descripciones.length; index++) {

                // else{
                  let string_cr=inventario_bases[index]["CRICTICIDAD"]
                  let string_clientes= inventario_bases[index]["CLIENTE"];
                  if(lista_buscador.length && lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                    if(!lista_bu_ch.length){
                       results.push(inventario_bases[index])             
                    }else if(lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        results.push(inventario_bases[index])

                    }
                   
                  }else if(lista_bu_ch.length && lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        if(!lista_buscador.length){
                       results.push(inventario_bases[index])
                     
                    }else if(lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                        results.push(inventario_bases[index])
                       
                    }

                  }
          }
        }

    tabla.innerHTML="";
    let color_fila=true;
  if(results.length>0){
    // results=filtrar_stock(results)
  //    ciclo para añadir a la lista el contenido
     for (let i = 0; i < results.length; i++) {
      contador_objetos_select++;
      contador_piezas_select=contador_piezas_select+parseInt(results[i].STOCK_ACTUAL);
      contador_valor_select=parseFloat(contador_valor_select)+parseFloat(calculo_total(results[i].COSTO_UNITARIO,results[i].STOCK_ACTUAL));
           //Inicializar la tabla
        crear_Tabla(results[i]);
    
     }
     color_fila=true;
     //Colorear tabla blanco y gris
     colorear_tabla(tabla,color_fila)
  }
    document.querySelector(".Numero_cargados").textContent=contador_objetos_select
  document.querySelector(".Numero_piezas_cargados").textContent=parseInt(contador_piezas_select);
  document.querySelector(".Numero_valor_cargados").textContent="$ "+parseInt(contador_valor_select);
}

//calcular costo total con unidad
function calculo_total(costo,piezas){
    resultado=parseFloat(piezas)*parseFloat(costo);
return resultado.toFixed(2);
}
// Sekeccionar el tipo de refaccion que se selecciona
var valor_box_drop=document.querySelector(".refaccion_lista");
   valor_box_drop.addEventListener("click",(event)=>{
    let valor_puesto=event.target.textContent;
    document.querySelector("#Refaccion").textContent=valor_puesto
   })
// Seleccionar el tipo de busqueda que se va a realizar
var lista_drop_busq=document.querySelector(".lista_drop_busq");
   lista_drop_busq.addEventListener("click",(event)=>{
    let valor_puesto=event.target.textContent;
    document.getElementById("adir_input").placeholder=`Busqueda por: ${event.target.textContent}`;
    document.querySelector(".button_drop_busq").textContent=valor_puesto;
   })

 
var valor_index=0;

//Cargar los datos del material que se va a actualizar
function cargar_datos(event){
  // Modal
  let valor_update=document.querySelector(".Material_formulario").children
  //Tabla
let valor_bton=event.parentElement.parentElement.children
valor_update[0].children[1].value=valor_bton[1].textContent
valor_update[1].children[1].value=valor_bton[2].textContent
valor_update[2].children[1].value=valor_bton[3].textContent
valor_update[3].children[1].value=valor_bton[4].textContent
valor_update[4].children[1].children[0].textContent=valor_bton[5].textContent
console.log()
 dropdown_almacen.textContent=propiedad_almacen[event.parentElement.parentElement.querySelector(".almacen_id").id];
 dropdown_almacen.id=event.parentElement.parentElement.querySelector(".almacen_id").id;

 dropdown_consumo.textContent=valor_bton[19].textContent;
// dropdown_consumo.id=event.parentElement.parentElement.querySelector(".almacen_id").id;
valor_index=valor_bton[23].id
var x = valor_update[5].children[1];
x.innerHTML="";
//Actualizar las opciones de los materiales
  var option = document.createElement("option");
  option.value = valor_bton[0].textContent;
  option.text = valor_bton[0].textContent;
  x.add(option);
  //Agregar las ubicaciones
  for (let index = 0; index < ubicaciones_base.length; index++) {
  var option = document.createElement("option");
  option.value = ubicaciones_base[index].letra;
  option.text = ubicaciones_base[index].letra;
  x.add(option);
}
valor_update[6].children[1].value=valor_bton[6].textContent
valor_update[7].children[1].value=valor_bton[7].textContent
valor_update[8].children[1].children[0].textContent=valor_bton[8].textContent
//Colores segun cricticidad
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
console.log(valor_update)
valor_update[14].children[1].value=parseFloat(valor.substring(1))
valor_update[15].children[1].value=valor_bton[17].textContent
valor_update[16].children[1].value=valor_bton[18].textContent
valor_update[19].children[1].value=valor_bton[21].textContent
// console.log((parseInt(valor_bton[22].textContent))?"Activado":"Desactivado")
dropdown_actu_stock.textContent=(parseInt(valor_bton[22].textContent))?"Activado":"Desactivado"
if(valor_bton[21].textContent=="Aviso no generado"){
  valor_update[19].children[1].disabled=true
}else{
   valor_update[19].children[1].disabled=false
}
id_tabla_mod=valor_bton[23].id

// console.log(valor_bton[20].id,id_tabla_mod)
}

//Funcion agregar color a la tabla
function colorear_tabla(color_fila){
    for (let i = 0; i < tabla.children.length; i++) {
        let fila=  tabla.children[i];
        //Si true color blanco
  if (color_fila){
tabla.children[i].style.backgroundColor="#eee";
color_fila=false
  }
  //Color gris
  else{
tabla.children[i].style.backgroundColor="#9e9e9e";
color_fila=true
  }
  // funcion verificar stock
   color_aviso(fila,i)
     }
}
//Variables de la cricticidad
var selector_cricticidad=document.querySelector(".cricticidad_lista");
var selector_consumibles=document.querySelector(".consumibles_lista");
// function selector_consumibles(event){
//     let valor_puesto=event.target.textContent;
//   document.querySelector("#consumibles").textContent=valor_puesto;
// }
var selector_unidad=document.querySelector(".unidad_lista");
var updateButton_nuevo = document.getElementById("anadir_nuevo");

updateButton_nuevo.addEventListener("click", function (event) {
  let valor_update=document.querySelector(".Material_formulario").children
  // Se pierde el focus
  updateButton_nuevo.blur()
  console.log(valor_index)
 if(!valor_indefinido(valor_index))return
 verificar_sesion_activa().then( async ({ID,almacen})=>{
  let id=ID;
    let valor_ubi=0;
    let fila_mod=document.querySelector(`[id='${id_tabla_mod}']`).parentElement
    for (let index = 0; index < ubicaciones_base.length; index++) {
      let comparar=ubicaciones_base[index].letra
      let comparar2=valor_update[5].children[1].selectedOptions[0].textContent
      if(comparar.toString()==comparar2.toString()){
        valor_ubi=ubicaciones_base[index].index
      }
    }
    let valor_inv_anterior=parseFloat(fila_mod.children[15].textContent.substring(1));
    let valor_siguiente=parseFloat(valor_update[14].children[1].value);
  if(valor_siguiente != valor_inv_anterior){
    console.log(valor_inv_anterior,valor_siguiente)
      if(valor_siguiente>valor_inv_anterior){
        let result_resta=valor_siguiente-valor_inv_anterior
      await Query_obtener_t("./php/query_general/subir_datos.php",{ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_entrada( ID_ADMIN, ID_MATERIAL, ID_MES, UNIDADES_NUEVAS, VALOR_UNITARIO_ENTRADA, PROVEEDOR, RFQ, CONCEPTO) 
                     VALUES (${id},${valor_index},:a,0.00, ((SELECT STOCK_ACTUAL FROM tb_material where ID_MATERIAL=${valor_index})*(${result_resta})),'N/A','N/A', 'Ajuste Material');
                     `}).then(data=>{
                console.log(data)
            })}
          else{
            let result_resta=valor_inv_anterior-valor_siguiente 
            await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,actualizar:false,consulta:`
                     INSERT INTO tb_pedido_salida(ID_ADMIN, ID_USUARIO, ID_MATERIAL, ID_MES, CANTIDAD_SOLICITADA, PRECIO_PEDIDO, AREA_SOLICITANTE, LINEA, PROYECTO, CONCEPTO_SALIDA) 
                     VALUES (${id},(SELECT ID_USUARIO FROM tb_usuario where N_NOMINA=1),${valor_index},:a,0.00,( (SELECT STOCK_ACTUAL FROM tb_material where ID_MATERIAL=${valor_index})*(${result_resta})),'AJUSTE','OTRO','AJUSTE','Ajuste Salida')
                     `}).then(data=>{
               // Recargar el modal
              console.log(data)
          })
          }
  }
  // console.log(fila_mod.querySelector(".almacen_id").id)
  // if(valor_update[17].children[1].id==fila_mod.querySelector(".almacen_id").id){
  //   console.log("hola")
  // }
// Cambiar almacen

  // ,CONSUM_REFACC='${valor_update[18].children[1].children[0].textContent}'
     await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:id,consulta:false,actualizar:`UPDATE tb_material SET DESCRIPCION_MATERIAL='${valor_update[0].children[1].value}',MARCA='${valor_update[1].children[1].value}',MODELO='${valor_update[2].children[1].value}'
            ,SOBRENOMBRE='${valor_update[3].children[1].value}',TIPO_REFACCION='${valor_update[4].children[1].children[0].textContent}',ID_UBICACION=${valor_ubi},CLIENTE='${valor_update[6].children[1].value}',TIEMPO_ENTREGA=${(valor_update[7].children[1].value)?valor_update[7].children[1].value:0},CRICTICIDAD='${valor_update[8].children[1].children[0].textContent}'
            ,STOCK_MINIMO=${(valor_update[9].children[1].value)?valor_update[9].children[1].value:0},PUNTO_REORDEN=${(valor_update[10].children[1].value)?valor_update[10].children[1].value:0},STOCK_OPTIMO=${(valor_update[11].children[1].value)?valor_update[11].children[1].value:0},STOCK_MAXIMO=${(valor_update[12].children[1].value)?valor_update[12].children[1].value:0}
            ,UNIDAD_MATERIAL='${valor_update[13].children[1].children[0].textContent}',COSTO_UNITARIO=${(valor_update[14].children[1].value)?valor_update[14].children[1].value:0},CONSUMO_MES=${(valor_update[15].children[1].value)?valor_update[15].children[1].value:0}
            ,TIEMPO_CONSUMO=${(valor_update[16].children[1].value)?valor_update[16].children[1].value:0},ID_ALMACEN=${valor_update[17].children[1].id},CONSUM_REFACC='${valor_update[18].children[1].textContent}',TIEMPO_CONSUMO_MOD=${(valor_update[20].children[1].textContent=="Desactivado")?0:1}
            WHERE ID_MATERIAL=${valor_index};
  `}).then(async respose=>{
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
                                      
                                      // console.log(fila_mod.children[9].textContent,fila_mod.children[13].textContent)
                                      // console.log(parseInt(valor_update[14].children[1].value),parseFloat(fila_mod.children[9].textContent))
                              fila_mod.children[16].textContent=`$${calculo_total(parseFloat(valor_update[14].children[1].value),parseFloat(fila_mod.children[9].textContent))}`;
                                       
                                      fila_mod.children[15].textContent=`$${parseFloat(valor_update[14].children[1].value).toFixed(3)}`
                                     

                                        fila_mod.children[17].textContent=valor_update[15].children[1].value
                                          fila_mod.children[18].textContent=valor_update[16].children[1].value
                                           fila_mod.children[1].id=valor_update[17].children[1].id
                                           fila_mod.children[19].textContent=valor_update[18].children[1].textContent
                                           let valor_rfq_new=valor_update[19].children[1].value
                                           let valor_rfq_old=fila_mod.children[21].textContent
                                            if(valor_rfq_old!=valor_rfq_new){
                                              await Query_obtener_t("./php/query_general/subir_datos.php",{ID_ADMIN:id,consulta:false,actualizar:`UPDATE tb_correo_rfq SET NUMERO_RFQ="${valor_rfq_new}",FECHA_MODIFICACION=CURDATE()  WHERE tb_correo_rfq.ID_MATERIAL=${valor_index}`}).then(()=>{
                                              fila_mod.children[21].textContent=valor_rfq_new
                                            })
                                            }
                                        fila_mod.className="";

                           
      if (parseInt(fila_mod.children[9].textContent)>parseInt(fila_mod.children[13].textContent)){
        // fila_mod.className="table-info";
              fila_mod.style.backgroundColor="#bee5eb"
            }
            console.log(parseInt(fila_mod.children[9].textContent),parseInt(fila_mod.children[13].textContent))
            if (parseInt(fila_mod.children[9].textContent)<parseInt(fila_mod.children[11].textContent)){
               //  tabla.children[index].style.backgroundColor="rgb(237, 109, 109)"tabla.children[index].style.backgroundColor="#f5c6cb"
              //  fila_mod.className="table-danger";
              fila_mod.style.backgroundColor="#f5c6cb"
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
//  selector_consumibles.addEventListener("click",(event=>{
//   let valor_puesto=event.target.textContent;
//   document.querySelector("#consumibles").textContent=valor_puesto;
 
//  }))
selector_cricticidad.addEventListener("click",(event)=>{
      
  let valor_puesto=event.target.textContent;
  document.querySelector("#Cricticidad").textContent=valor_puesto;
  document.querySelector("#Cricticidad").style.backgroundColor=event.target.style.backgroundColor
 })
 const valor_dropdown=document.querySelector(".button_drop_busq");

function agregar_lista(){
    //declarar la funcionalidad al cambiar texto
    input_busqueda.addEventListener("input",()=>{ 
      
      if(!valor_indefinido(descripciones[0]))return
      if(Editado){
        alert("Refresque la pagina antes de continuar");
        return;
      }
        let lista_ch_criticos=lista_drop_criticos.querySelectorAll(".form-check-input");
          let lista_checks_estatic = lista_drop_clientes.querySelectorAll(".form-check-input");
       let busqueda= document.getElementById("adir_input").value
       //No hacer nada cuando es vacio
       if (busqueda.trim()===""){
           
         lista_checks_estatic.forEach(element=>{
          if(element.checked==true){
            Tabla_clientes()
            return;
          }
         })
         lista_ch_criticos.forEach(element=>{
          if(element.checked==true){
            Tabla_clientes()
            return;
          }
         })

        document.querySelector(".Numero_cargados").textContent=total_material;
        document.querySelector(".Numero_piezas_cargados").textContent=parseInt(total_piezas);
        document.querySelector(".Numero_valor_cargados").textContent="$ "+parseInt(total_valor);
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
      contador_piezas_select=0
      contador_valor_select=0
       let valor_true_false=false;
       let busqueda_estantes="";
       //Ciclo para añadir los elementos que incluyan lo que se escriba
        let lista_buscador=[]
        let lista_bu_ch=[];

         lista_checks_estatic.forEach(element=>{
          if(element.checked==true){
              lista_buscador.push(element.id)
          }
         })
         lista_ch_criticos.forEach(element=>{
          if(element.checked==true){
              lista_bu_ch.push(element.id)
          }
         })
        //  console.log(lista_buscador)
       switch (valor_dropdown.textContent) {
        case "Descripcion y Modelo":
          for (let index = 0; index < descripciones.length; index++) {
            if(descripciones[index].toLowerCase().includes(busqueda.toLowerCase()) ||  modelos[index].toString().toLowerCase().includes(busqueda.toLowerCase()) ){
               let string_cr=inventario_bases[index]["CRICTICIDAD"]
                let string_clientes= inventario_bases[index]["CLIENTE"];
                if(!lista_buscador.length && !lista_bu_ch.length){
                      results.push( inventario_bases[index])
                      
                }else if(lista_buscador.length && lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                    if(!lista_bu_ch.length){
                       results.push(inventario_bases[index])             
                    }else if(lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        results.push(inventario_bases[index])

                    }
                   
                  }else if(lista_bu_ch.length && lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        if(!lista_buscador.length){
                       results.push(inventario_bases[index])
                     
                    }else if(lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                        results.push(inventario_bases[index])
                       
                    }

                  } 
                     
                     
                //     else{
              //   // else{
              //     let string_clientes= inventario_bases[index]["CLIENTE"];
              //      let string_cr=inventario_bases[index]["CRICTICIDAD"]
              //     if(lista_buscador.some(item => string_clientes.toString().includes(item))){
                 
              //     // if(.toString().includes(dropdown_clientes.id)){
              //       results.push(inventario_bases[index])
                       
              //     }
              // }
          }
        }
          break;
          case "Marca":
            for (let index = 0; index < descripciones.length; index++) {
             if(marca[index].toLowerCase().includes(busqueda.toLowerCase())){
                let string_cr=inventario_bases[index]["CRICTICIDAD"]
                let string_clientes= inventario_bases[index]["CLIENTE"];
                if(!lista_buscador.length && !lista_bu_ch.length){
                      results.push( inventario_bases[index])
                      
                }else if(lista_buscador.length && lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                    if(!lista_bu_ch.length){
                       results.push(inventario_bases[index])             
                    }else if(lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        results.push(inventario_bases[index])

                    }
                   
                  }else if(lista_bu_ch.length && lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        if(!lista_buscador.length){
                       results.push(inventario_bases[index])
                     
                    }else if(lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                        results.push(inventario_bases[index])
                       
                    }

                  } 
                }
              }
            break;
          case "Ubicacion":
           if(!busqueda.toLowerCase().includes("est ")){
            return;
           }
            for (let index = 0; index < descripciones.length; index++) {
             if(ubicaciones_busqueda[index].toLowerCase().includes(busqueda.toLowerCase())){
                 let string_cr=inventario_bases[index]["CRICTICIDAD"]
                let string_clientes= inventario_bases[index]["CLIENTE"];
                if(!lista_buscador.length && !lista_bu_ch.length){
                      results.push( inventario_bases[index])
                      
                }else if(lista_buscador.length && lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                    if(!lista_bu_ch.length){
                       results.push(inventario_bases[index])             
                    }else if(lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        results.push(inventario_bases[index])

                    }
                   
                  }else if(lista_bu_ch.length && lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        if(!lista_buscador.length){
                       results.push(inventario_bases[index])
                     
                    }else if(lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                        results.push(inventario_bases[index])
                       
                    }

                  } 
                }
              }

          break;
          case "Sobrenombre":
           for (let index = 0; index < descripciones.length; index++) {
             if(sobrenombre[index].toLowerCase().includes(busqueda.toLowerCase())){
                let string_cr=inventario_bases[index]["CRICTICIDAD"]
                let string_clientes= inventario_bases[index]["CLIENTE"];
                if(!lista_buscador.length && !lista_bu_ch.length){
                      results.push( inventario_bases[index])
                      
                }else if(lista_buscador.length && lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                    if(!lista_bu_ch.length){
                       results.push(inventario_bases[index])             
                    }else if(lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        results.push(inventario_bases[index])

                    }
                   
                  }else if(lista_bu_ch.length && lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        if(!lista_buscador.length){
                       results.push(inventario_bases[index])
                     
                    }else if(lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                        results.push(inventario_bases[index])
                       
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
                 let string_cr=inventario_bases[index]["CRICTICIDAD"]
                let string_clientes= inventario_bases[index]["CLIENTE"];
                if(!lista_buscador.length && !lista_bu_ch.length){
                      results.push( inventario_bases[index])
                      
                }else if(lista_buscador.length && lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                    if(!lista_bu_ch.length){
                       results.push(inventario_bases[index])             
                    }else if(lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        results.push(inventario_bases[index])

                    }
                   
                  }else if(lista_bu_ch.length && lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        if(!lista_buscador.length){
                       results.push(inventario_bases[index])
                     
                    }else if(lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                        results.push(inventario_bases[index])
                       
                    }

                  } 
                }
              }
          break;

        //   case "Cricticidad":
        //   for (let index = 0; index < descripciones.length; index++) {
        //     if(Cricticidad[index].toLowerCase().includes(busqueda.toLowerCase())){
        //    if(!lista_buscador.length){
        //               results.push( inventario_bases[index])

                      
        //             }else{
        //         // else{
        //           let string_clientes= inventario_bases[index]["CLIENTE"];
        //           if(lista_buscador.some(item => string_clientes.toString().includes(item))){
        //           // if(.toString().includes(dropdown_clientes.id)){
        //             results.push(inventario_bases[index])

                       
        //           }
        //         // }
        // }
             
        //   }}
        //   break;
          case "Refaccion-Consumible":
          for (let index = 0; index < descripciones.length; index++) {
            if(consumibles[index].toLowerCase().includes(busqueda.toLowerCase())){
           let string_cr=inventario_bases[index]["CRICTICIDAD"]
                let string_clientes= inventario_bases[index]["CLIENTE"];
                if(!lista_buscador.length && !lista_bu_ch.length){
                      results.push( inventario_bases[index])
                      
                }else if(lista_buscador.length && lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                    if(!lista_bu_ch.length){
                       results.push(inventario_bases[index])             
                    }else if(lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        results.push(inventario_bases[index])

                    }
                   
                  }else if(lista_bu_ch.length && lista_bu_ch.some(item=>string_cr.toString().includes(item))){
                        if(!lista_buscador.length){
                       results.push(inventario_bases[index])
                     
                    }else if(lista_buscador.some(item => string_clientes.toString().includes(item)) ){
                        results.push(inventario_bases[index])
                       
                    }

                  } 
             
          }}
          break;

        default:
          break;
       }
       
    // console.log(contador_objetos_select,contador_piezas_select,contador_objetos_select,results)
   

    
       //eliminar datos de la lista
       tabla.innerHTML="";
       let color_fila=true;
    if(results.length>0){
      // console.log(results)
    //    ciclo para añadir a la lista el contenido
    // results=filtrar_stock(results)
       for (let i = 0; i < results.length; i++) {
        contador_objetos_select++;
        contador_piezas_select=contador_piezas_select+parseInt(results[i].STOCK_ACTUAL);
        contador_valor_select=parseFloat(contador_valor_select)+parseFloat(calculo_total(results[i].COSTO_UNITARIO,results[i].STOCK_ACTUAL));
             //Inicializar la tabla
          crear_Tabla(results[i]);
      
       }
       color_fila=true;
       //Colorear tabla blanco y gris
       colorear_tabla(color_fila)
    }
     document.querySelector(".Numero_cargados").textContent=contador_objetos_select
  document.querySelector(".Numero_piezas_cargados").textContent=parseInt(contador_piezas_select);
  document.querySelector(".Numero_valor_cargados").textContent="$ "+parseInt(contador_valor_select);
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
    position: sticky;" class="almacen_id texto_con_espacios" id="${tabla_in.ID_ALMACEN}">${tabla_in.DESCRIPCION_MATERIAL}</td>
    <td class="texto_con_espacios">${tabla_in.MARCA}</td>
    <td class="texto_con_espacios">${tabla_in.MODELO}</td>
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
    <td hidden>${tabla_in.CONSUMO_MES}</td>
    <td hidden>${tabla_in.TIEMPO_CONSUMO}</td>
    <td>${tabla_in.CONSUM_REFACC}</td>
    <td>${tabla_in.TIEMPO_DIAS} dias</td>
    <td>${tabla_in.NUMERO_RFQ}</td>
    <td hidden>${tabla_in.TIEMPO_CONSUMO_MOD}</td>
    <td id="${tabla_in.ID_MATERIAL}" class="id_mat_eliminar"><button class="btn btn-success" id="Nuevo_producto" onclick="cargar_datos(this)" data-bs-toggle="modal" data-bs-target="#Entrada_form">Editar</button></td>
    <td style="max-width:50px" class="eliminar_P"><button  class="button_eliminar" onclick="cargar_eliminacion(this)" data-bs-toggle="modal" data-bs-target="#añadirDialog">Borrar</button></td>

     `
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
   //Si el stock es menor al punto de reorden se coloca la fila al inicio
            if (parseInt(tabla_in.STOCK_ACTUAL)<parseInt(tabla_in.PUNTO_REORDEN)){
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
verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  let separar_almacen=almacen.split(",");
  let promesas= separar_almacen.map(async element => {
 let resul= await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
    WITH tb_pedido_entrada2 AS (
  SELECT *,
         ROW_NUMBER() OVER (PARTITION BY tb_pedido_entrada.ID_MATERIAL ORDER BY tb_pedido_entrada.ID_PEDIDO_ENTRADA DESC) AS rn
  FROM tb_pedido_entrada
)
SELECT t1.*, t4.*, IFNULL(t5.NUMERO_RFQ,"Aviso no generado") AS NUMERO_RFQ, IFNULL(TIMESTAMPDIFF(
         DAY,
         STR_TO_DATE(CONCAT(t3.YEAR,'-',t3.MES,'-',t3.DIA), '%Y-%m-%d'),
         CURRENT_DATE()
		)
       , TIMESTAMPDIFF(
         DAY,
         STR_TO_DATE("2025-03-10", '%Y-%m-%d'),
         CURRENT_DATE()
       )) AS TIEMPO_DIAS
FROM tb_material t1
LEFT JOIN tb_pedido_entrada2 t2
  ON t1.ID_MATERIAL = t2.ID_MATERIAL AND t2.rn = 1
  LEFT JOIN tb_mes t3 on t3.ID_MES=t2.ID_MES  
  LEFT JOIN tb_ubicacion t4 on t4.ID_UBICACION=t1.ID_UBICACION
  LEFT JOIN tb_correo_rfq t5 on t1.ID_MATERIAL=t5.ID_MATERIAL AND NUMERO_CORREOS=1 WHERE MATERIAL_ACTIVO=1 AND ID_ALMACEN=${element}
  ORDER by t1.ID_MATERIAL;
    `})
return resul;
})
Promise.all(promesas).then((resultado) => {
        //si es array se hace con ciclo y si no, solo se llama la primera
let color_fila=true;
let respose=[];

for (let index = 0; index < separar_almacen.length; index++) {
  respose=respose.concat(resultado[index])
  console.log(resultado[index])
}
let valor_llaves = Object.keys(respose[0]);
tb_diccionario_tablas=respose[0];
console.log(respose)
if (respose.length){
  
    inventario_bases=respose;
    console.log(respose.length)
    for (let index = 0; index < respose.length; index++) {
       valor_llaves.forEach(element => {
            if(index==0){
                diccionario_mod[element]=[]
            }
                diccionario_mod[element].push(respose[index][element]);
          })
        stock.push(respose[index].STOCK_ACTUAL);
        sobrenombre.push(respose[index].SOBRENOMBRE);
        marca.push(respose[index].MARCA);
       //meter todos los datos de los materiales dentro de un array
       Cricticidad.push(respose[index].CRICTICIDAD)
       consumibles.push(respose[index].CONSUM_REFACC)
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
     consumibles.push(respose.CONSUM_REFACC)
    modelos.push(respose.MODELO);
        stock.push(respose.STOCK_ACTUAL);
        sobrenombre.push(respose.SOBRENOMBRE);
        marca.push(respose.MARCA)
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
    document.querySelector(".Numero_piezas_cargados").textContent=parseInt(total_piezas);
         document.querySelector(".Numero_valor_cargados").textContent="$ "+parseInt(total_valor);
 //funcinalidad de elegir datos segun lo que se escriba
 agregar_lista();
 color_fila=true;
 //Agregar color a la tabla
colorear_tabla(color_fila);


})
    
    //  ubicaciones_base.push(`Est ${respose[index].NUMERO_ESTANTE} / ${respose[index].LETRA_ESTANTE}${respose[index].NIVEL_ESTANTE}`)
 await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
SELECT 
 *
FROM 
  tb_ubicacion
`}).then(respose=>{
      //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
if (respose.length){
for (let index = 0; index < respose.length; index++) {
  
  ubicaciones_base.push({letra:`Est ${respose[index].NUMERO_ESTANTE} / ${respose[index].LETRA_ESTANTE}${respose[index].NIVEL_ESTANTE}`,index:respose[index].ID_UBICACION})
}
 
}
    })

 await Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
 SELECT 
        *
        FROM 
        tb_almacen WHERE ( SELECT USUARIO_ADMIN FROM tb_admin where ID_ADMIN=${id})="Administrador" or PROPIETARIO =(SELECT ALMACEN FROM tb_admin where ID_ADMIN=${id}) ;
`}).then(respose=>{
      //si es array se hace con ciclo y si no, solo se llama la primera
console.log(respose)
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

  });
// salir de la ventana


// Evento que revela el menu desplegable de pestañas
// menu.addEventListener("click",()=>{
//    if (barra.style.display=="block")
//       barra.style.display="none"
//    else (barra.style.display="block")

// })      

//funcion que colorea las filas segun el stock
function color_aviso(fila,index){
  // console.log(parseInt(fila.children[9].textContent)>fila.children[13].textContent)
    if (parseInt(fila.children[9].textContent)>fila.children[13].textContent){
        
        tabla.children[index].style.backgroundColor="#bee5eb"
        // tabla.children[index].className="table-info";
        return;
            }
            if (parseInt(fila.children[9].textContent)<fila.children[11].textContent){
                tabla.children[index].style.backgroundColor="#f5c6cb"
              //  tabla.children[index].className="table-danger";
                return;
                    }
}

  var  imagen_menu=document.querySelector(".imagenMenu");
  // Cuando el usuario presione en cualquier lugar se cierra el modal


    // Boton para ayuda
   // var boton_ayuda=document.querySelector(".ayuda_button");
    var ayudaDialog = document.getElementById("ayuda_dialog");
  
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
//     if(!id_tabla_mod || id_tabla_mod.toString()=="undefined"){
//   alert("Valor inexistente");
//   return;
// }  
        if(!valor_indefinido(id_tabla_mod))return
            console.log("tabla_mod")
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

   await verificar_sesion_activa().then(async({ID,almacen})=>{
  await Query_obtener_t("./php/peticiones/activador_reporte_mes.php",{ ID_ADMIN:ID,consulta:numero}).then(async respose=>{
                   //Seleccionar el material nuevo
            console.log(respose)
            if(!respose){
              alert("Vacie el inventario y cree el reporte mensual")
              return;
            }else{
              //insertar el material nuevo
              
              await Query_obtener_t("./php/query_general/subir_datos.php",{ ID_ADMIN:ID,consulta:false,actualizar:`
                     UPDATE tb_material SET MATERIAL_ACTIVO=0 WHERE ID_MATERIAL=${numero} ;
         `}).then(respose=>{
                   //Seleccionar el material nuevo
            console.log(respose)})
             alert("Material eliminado correctamente");
                //Recargar la pagina
                location.reload()
            }
          })
        })   
       }
    // UPDATE tb_material SET STOCK_MINIMO=ROUND(((TIEMPO_ENTREGA/TIEMPO_CONSUMO)*CONSUMO_MES) ,0) ; TIEMPO EN DIAS Y CONSUMO_MES PIEZAS 

    // UPDATE tb_material SET PUNTO_REORDEN=ROUND((CONSUMO_MES/2)+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_OPTIMO=ROUND(CONSUMO_MES+STOCK_MINIMO ,0) ;

    // UPDATE tb_material SET STOCK_MAXIMO=ROUND(STOCK_OPTIMO*1.2 ,0) ;
    function cargar_eliminacion(props){
      let valor_bton=props.parentElement.parentElement.children
      id_tabla_mod=valor_bton[23].id
    }
    Btn_descargar.addEventListener("click",()=>{
    convertidor_excel(diccionario_mod,"Inventarios",Object.keys(tb_diccionario_tablas))
})
// function filtrar_stock(datos){
//   let props_a=document.querySelector(".filtrar_stock");
//     let clase_titulo=props_a.children[0].children[1].className;
//   if(clase_titulo=="triangulo-abajo"){
//   // let select_triangulos=document.querySelector(".triangulo_arriba")
//   //   select_triangulos.className="triangulo-abajo";
 
//  props_a.children[0].children[1].className="triangulo_arriba"
//  datos.sort((a, b) => a.STOCK_ACTUAL - b.STOCK_ACTUAL);
// }else{
//   props_a.children[0].children[1].className="triangulo-abajo"
//   datos.sort((a, b) => b.STOCK_ACTUAL - a.STOCK_ACTUAL);
// }
// return datos
// }, TIEMPO_ENTREGA=(select TIMESTAMPDIFF (DAY,FECHA_CREACION,CURDATE()) WHERE ID_MATERIAL=${valor_index})