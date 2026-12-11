const form = document.querySelector("body");
var fecha_final=document.querySelector("#fecha_fin");
var fecha_inicio=document.querySelector("#fecha_in");
var tabla=form.querySelector(".tabla_cuerpo");
const input_busqueda=form.querySelector(".input_actualizar");
var tabla_inicial=document.createElement("tbody");
tabla_inicial.className="tabla_cuerpo";
 const valor_dropdown=document.querySelector(".button_drop_busq");
// Obtener la fecha actual.
const fecha=new Date();
var año=fecha.getFullYear();
var mes=fecha.getMonth();
var dia=fecha.getDay();
var tb_diccionario_tablas={};
var diccionario_salidas={};
// Calcular las fechas iniciales
mes++
let dates=new Date
fecha_final.value=dates.toISOString().substring(0,10);
fecha_inicio.value=new Date(año,mes-3,1).toISOString().substring(0,10);
var fecha_fin_value=fecha_final.value.split("-");
var fecha_inicio_value=fecha_inicio.value.split("-");
const dato_guardado_titulo=document.getElementsByClassName("titulo_salidas")[0]
dato_guardado_titulo.textContent=`Salidas ${fecha_inicio.value} a ${fecha_final.value}`
var Btn_descargar=document.querySelector(".Btn_descargar button")

var lista_drop_busq=document.querySelector(".lista_drop_busq");
var lista_drop_Col1 =document.querySelector(".lista_drop_Col1");
// lista_drop_Col1.
var button_drop_selector =document.querySelector(".button_drop_selector");
var select_query="";
var group_query="";


fetch("./php/verificar_sesion.php").then(data=>{
   if (data.redirected){
      //inicio
       window.location.assign(data.url)
   }
   else
   {   
       return data.json()
   }
  
})
function salir_ventana(){
   fetch("./php/salir_sesion.php"
).then(data=>{
   window.location.assign("./index.html");
})}
window.addEventListener('pageshow', (event) => {
   if (event.persisted ) {
       window.location.href = 'index.html';
   }})

Btn_descargar.addEventListener("click",()=>{
    convertidor_excel(diccionario_mod,dato_guardado_titulo.textContent,["CANTIDAD","PRECIO"].concat(Object.keys(tb_diccionario_tablas)))
})
    lista_drop_busq.addEventListener("click",(event)=>{
        let valor_puesto=event.target.textContent;
        if(!valor_puesto.trim()){
            return;
        }
        valor_dropdown.id=event.target.id
        valor_dropdown.textContent=valor_puesto;
    })
     lista_drop_Col1.addEventListener("click",(event)=>{
        let valor_puesto=event.target.textContent;
        if(!valor_puesto.trim()){
            return;
        }
        let borrar_l=lista_drop_Col1.querySelector(`#${valor_puesto}`);
         let lista_element=document.createElement("li");
        //  lista_element.setAttribute('data-dismiss', 'modal');
                lista_element.className="dropdown-item";
                lista_element.id=event.target.id;
                lista_element.innerHTML=valor_puesto;
                lista_drop_busq.append(lista_element);
        borrar_l.remove();
        button_drop_selector.id=event.target.id
        // button_drop_selector.textContent=valor_puesto;
        
         tb_diccionario_tablas[valor_puesto]=0;
        llamar_datos(valor_puesto);
            // option.value = 20
            // option.text = 20
            // x_1.add(option);
            // llamar_datos();
            if (group_query==""){
                group_query="GROUP BY "+valor_puesto;
                select_query=","+valor_puesto;
                // console.log(`group by ${select_query}`,`${group_query}`)
                inicio_muestra(`${select_query}`,`${group_query}`);
                return;
                // console.log("jjjjjj")
            }
            // tb_diccionario_tablas[valor_puesto]=0;
            group_query=group_query+","+valor_puesto;
            select_query=select_query+","+valor_puesto;
            inicio_muestra(`${select_query}`,`${group_query}`);
            // console.log(`select_query ${select_query}`,`${group_query}`)
          
       })

async function inicio_muestra(Select,Groupby) {
fecha_fin_value=fecha_final.value.split("-");
fecha_inicio_value=fecha_inicio.value.split("-");
dato_guardado_titulo.textContent=`Salidas ${fecha_inicio.value} a ${fecha_final.value}`
console.log(fecha_fin_value,fecha_inicio_value);
diccionario_mod={}
    // console.log(`
    //             SELECT SUM(tb_pedido_salida.CANTIDAD_SOLICITADA) AS CANTIDAD,SUM(tb_pedido_salida.PRECIO_PEDIDO ) AS PRECIO ${Select} FROM tb_pedido_salida
    //             inner join tb_usuario on tb_usuario.ID_USUARIO=tb_pedido_salida.ID_USUARIO INNER JOIN 
    //             tb_admin on tb_admin.ID_ADMIN=tb_pedido_salida.ID_ADMIN inner join tb_material on 
    //             tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL INNER JOIN tb_mes on tb_mes.ID_MES= tb_pedido_salida.ID_MES
    //             WHERE str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>=str_to_date("${fecha_inicio_value[2]}-${fecha_inicio_value[1]}-${fecha_inicio_value[0]}",'%d-%m-%Y') 
    //             and str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<=str_to_date("${fecha_fin_value[2]}-${fecha_fin_value[1]}-${fecha_fin_value[0]}",'%d-%m-%Y')
    //             ${Groupby} limit 10000;
    //             `)
  await fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           },     
        //    SELECT COUNT(ID_USUARIO) FROM `tb_pedido_salida`GROUP BY ID_USUARIO ORDER BY  ID_USUARIO ASC 
         body: JSON.stringify({ ID_ADMIN:1,consulta:`
                SELECT SUM(tb_pedido_salida.CANTIDAD_SOLICITADA) AS CANTIDAD,SUM(tb_pedido_salida.PRECIO_PEDIDO ) AS PRECIO ${Select} FROM tb_pedido_salida
                inner join tb_usuario on tb_usuario.ID_USUARIO=tb_pedido_salida.ID_USUARIO INNER JOIN 
                tb_admin on tb_admin.ID_ADMIN=tb_pedido_salida.ID_ADMIN inner join tb_material on 
                tb_material.ID_MATERIAL=tb_pedido_salida.ID_MATERIAL INNER JOIN tb_mes on tb_mes.ID_MES= tb_pedido_salida.ID_MES
                WHERE str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')>=str_to_date("${fecha_inicio_value[2]}-${fecha_inicio_value[1]}-${fecha_inicio_value[0]}",'%d-%m-%Y') 
                and str_to_date(concat(tb_mes.DIA,"-",tb_mes.MES,"-",tb_mes.YEAR),'%d-%m-%Y')<=str_to_date("${fecha_fin_value[2]}-${fecha_fin_value[1]}-${fecha_fin_value[0]}",'%d-%m-%Y')
                ${Groupby} limit 10000;
                `})
//  SELECT SUM(CANTIDAD_SOLICITADA) AS CANTIDAD_SOLICITADA,tb_usuario.ID_USUARIO,tb_usuario.N_NOMINA,tb_usuario.NOMBRE_USUARIO FROM tb_pedido_salida INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_pedido_salida.ID_USUARIO GROUP BY tb_pedido_salida.ID_USUARIO;
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        console.log(respose.length)
        if(respose.length){
            if(respose.length>10000){
                alert("Maximo de datos mostrados alcanzados, cambie el rango de fechas")
            }
           let valor_llaves = Object.keys(respose[0]);
           console.log(valor_llaves);
         diccionario_salidas={};
       
        for (let index = 0; index < respose.length; index++) {
            let fila_a="";
            
            valor_llaves.forEach(element => {
            if(index==0){
                 diccionario_salidas[element]=[]
                diccionario_mod[element]=[]
            }
            // console.log(index,diccionario_salidas[element],diccionario_salidas,element)
            diccionario_salidas[element].push(respose[index][element]);
           diccionario_mod[element].push(respose[index][element]);
             if(element=="PRECIO")
                {
                  fila_a=fila_a+`<td >$${respose[index][element]}</td>`;
                }else{
                     fila_a=fila_a+`<td >${respose[index][element]}</td>`;
                }
             
            });
            
             var añadir=document.createElement("tr");
            añadir.innerHTML=fila_a;
            tabla.append(añadir);
        } 
 tabla_inicial.innerHTML=tabla.innerHTML;
        agregar_lista();
            
        }

     })

    
}
fetch("./php/verificar_sesion.php", {
    method: "POST",
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
       },     
     body: JSON.stringify({ url:'info_materiales' })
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
 }).then(async id=>{
    await fetch("./php/obtener_tabla.php", {
        method: "POST",
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
           },     
        //    SELECT COUNT(ID_USUARIO) FROM `tb_pedido_salida`GROUP BY ID_USUARIO ORDER BY  ID_USUARIO ASC 
         body: JSON.stringify({ ID_ADMIN:id,consulta:`
                SELECT * FROM tb_diccionario_tablas where NOMBRE_TABLA="SALIDAS";
                `})
//  SELECT SUM(CANTIDAD_SOLICITADA) AS CANTIDAD_SOLICITADA,tb_usuario.ID_USUARIO,tb_usuario.N_NOMINA,tb_usuario.NOMBRE_USUARIO FROM tb_pedido_salida INNER JOIN tb_usuario ON tb_usuario.ID_USUARIO=tb_pedido_salida.ID_USUARIO GROUP BY tb_pedido_salida.ID_USUARIO;
    }).then(data=>{
        //descerealizar la promesa
       return data.json()
     }).then(respose=>{
        
        //si es array se hace con ciclo y si no, solo se llama la primera
        if(respose[0])
        {
            
            respose[0].TABLAS_QUERY.split(",");
            let respuesta_dic=respose[0].TABLAS_QUERY.split(",");
            
            for (let index = 0; index < respuesta_dic.length; index++) {
                tb_diccionario_tablas[respuesta_dic[index]]=1;
                let lista_element=document.createElement("li");
                lista_element.className="dropdown-item";
                lista_element.id=respuesta_dic[index];
                lista_element.innerHTML=respuesta_dic[index];
                lista_drop_Col1.append(lista_element);
            } 

        }
     })
 })

 const handler = (props) => {
  Actualizar_tabla(props);
};
async function Busqueda_tabla() {




}
const titulos_tabla=document.querySelector(".titulos_tabla");
const fotter_tabla=document.querySelector("tfoot tr");

 async function llamar_datos(nombre){
    tabla.innerHTML="";
    let titulo_tb=document.createElement("th");
    
    titulo_tb.innerHTML=
    `<div class="Titulo_mover">
        <label>${nombre}</label>
        <button class="triangulo-abajo"></button>
    </div>`
    titulo_tb.addEventListener("click",handler)
    titulos_tabla.append(titulo_tb);
    let fotter_tb=document.createElement("th");
    fotter_tb.innerHTML=
    `<div class="nueva_fila"></div>`
    
    fotter_tabla.append(fotter_tb)
 }

  async function reiniciar_tabla(){
    // titulo_tb.innerHTML="";
 document.querySelectorAll('.titulos_tabla th').forEach(function (userItem) {
        userItem.removeEventListener("click",handler)
});
lista_drop_busq.querySelectorAll('li').forEach(function (userItem) {
       
        let li_add=document.createElement("li");
        li_add.id=userItem.id;
        li_add.className=userItem.className;
        li_add.innerHTML=userItem.innerHTML;
        lista_drop_Col1.append(li_add)
        button_drop_selector.textContent="Añadir columna";
        valor_dropdown.textContent="Seleccione busqueda";
        
        // console.log(userItem)
        userItem.remove()
});
    titulos_tabla.innerHTML="";
    tabla.innerHTML="";
    let valor_fotter =fotter_tabla.querySelectorAll('th')
    for (let index = 2; index < valor_fotter.length; index++) {
        valor_fotter[index].remove()
    }
    group_query="";
    select_query="";
   
    let titulo_tb=document.createElement("th");

    titulo_tb.innerHTML=
    `<div class="Titulo_mover">
        <label>CANTIDAD</label>
        <button class="triangulo-abajo"></button>
    </div>`
   
    titulo_tb.addEventListener("click",handler)
    titulos_tabla.append(titulo_tb);

    let titulo_tc=document.createElement("th");
      
    titulo_tc.innerHTML=
    `<div class="Titulo_mover">
        <label>PRECIO</label>
        <button class="triangulo-abajo"></button>
    </div>`

    // let titulo_t=document.createElement("th");
    titulo_tc.addEventListener("click",handler)
    titulos_tabla.append(titulo_tc);

    // titulo_anadir=document.createElement("th");

    // titulo_anadir.innerHTML=
    // `<div class="nueva_fila">
    //     <label>Añadir nueva columna</label>
    //           <div class="Opciones_salidas_1">
    //             <div class="selector_Columna_1 dropdown">
    //                 <button class="btn btn-secondary dropdown-toggle button_drop_selector" type="button" data-toggle="dropdown" aria-expanded="false">Seleccione</button>
    //                   <ul class="dropdown-menu lista_drop_Col1 p-0" onclick="cerrar_dropdown()">                
    //                   </ul>
    //                 </div>
    //             </div>
    //           </div>`
    // fotter_tabla.append(titulo_anadir);

    // titulo_footer=document.createElement("th");

    // titulo_footer.innerHTML=
    // `<div class="nueva_fila"> 
    //                 </div>`
    // fotter_tabla.append(titulo_footer);
    inicio_muestra("","");
 }
 const handler_lista_input = () => {
    
       let busqueda= document.getElementById("adir_input").value
       //No hacer nada cuando es vacio
       if (busqueda.trim()===""){
        let t=document.createElement("tbody")
            tabla.innerHTML=tabla_inicial.innerHTML;
        //    console.log(tabla)
          return;
       }else{
       }

      
       let results=[];
       let indices=[];
       //Ciclo para añadir los elementos que incluyan lo que se escriba

       let valor_drop_eleg=valor_dropdown.textContent
       if(diccionario_salidas[valor_drop_eleg])
        {
            for (let index = 0; index < diccionario_salidas[valor_drop_eleg].length; index++) {
                // console.log(diccionario_salidas[valor_drop_eleg][index].toString())
                if(diccionario_salidas[valor_drop_eleg][index].toString().toLowerCase().includes(busqueda.toLowerCase())){
                    // results.push(diccionario_salidas[valor_drop_eleg][index]);
                    indices.push(index);
          }
       }
       }
       
       //eliminar datos de la lista
       tabla.innerHTML="";
    //    let color_fila=true;
    if(indices.length>0){
    //    ciclo para añadir a la lista el contenido
    let valor_llaves = Object.keys(diccionario_salidas);
    valor_llaves.forEach(element=>{
        diccionario_mod[element]=[];
    })
    indices.forEach(element => {
        // console.log(element)
         
          crear_Tabla(element,valor_llaves);
    });
    //    for (let i = 0; i < results.length; i++) {
             //Inicializar la tabla
        
          // Funcion para obtener los datos de la salida
        //   sum_rest(tabla.children.length-1);
      
    //    }
    //    color_fila=true;
       //Colorear tabla blanco y gris
    //    colorear_tabla(tabla,color_fila)
    }
};
 function agregar_lista(){
    
    //declarar la funcionalidad al cambiar texto
    input_busqueda.removeEventListener("input",handler_lista_input)
    input_busqueda.addEventListener("input",handler_lista_input)
    
 }  
 var diccionario_mod={};
 function crear_Tabla(valor_indice,llaves){
     let fila_a="";
            llaves.forEach(element => {
            diccionario_mod[element].push(diccionario_salidas[element][valor_indice]);
               if(element=="PRECIO")
                {
                     fila_a=fila_a+`<td >$${diccionario_salidas[element][valor_indice]}</td>`;
                }else{
                      fila_a=fila_a+`<td >${diccionario_salidas[element][valor_indice]}</td>`;
                }
            
            });
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
  
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
 }
function esNumero(texto) {
  return /^[+-]?\d+(\.\d+)?$/.test(texto);
}
  function Actualizar_tabla(props){
    // console.log(props)
    // if(props.tagName=="BUTTON"){
    //   console.log(props.parentElement)
    // }
    if (props.currentTarget){
        // console.log("hola")
        props=props.currentTarget
    }
console.log(props)
      let clase_titulo=props.children[0].children[1].className;
if(clase_titulo=="triangulo-abajo"){
  let select_triangulos=document.querySelectorAll(".triangulo_arriba")
  select_triangulos.forEach((element)=>{
    element.className="triangulo-abajo";
  })
 props.children[0].children[1].className="triangulo_arriba"
}
// console.log(props.textContent.trim())
// console.log(diccionario_mod)
let palabra_filtro=props.textContent.trim()
console.log(diccionario_mod)
if(diccionario_mod[palabra_filtro]){

// Paso 1: Obtener los índices originales
let nombres_diccionario = diccionario_mod[palabra_filtro].map((_, i) => i);

// Paso 2: Ordenar los índices por la lista 'nombres'
nombres_diccionario.sort((a, b) => 
    {
  const valA = diccionario_mod[palabra_filtro][a];
  const valB = diccionario_mod[palabra_filtro][b];
  // Si ambos son números, usar resta directa
  if (esNumero(valA) && esNumero(valB)) {
    return parseFloat(valA) - parseFloat(valB);
  }

  // Comparar como texto por defecto (localeCompare es seguro para strings)
  return String(valA).localeCompare(String(valB));
}

);
// console.log(nombres_diccionario)
// Paso 3: Reordenar todas las listas según los índices ordenados
let datosOrdenados = {};
for (let key in diccionario_mod) {
  datosOrdenados[key] = nombres_diccionario.map(i => diccionario_mod[key][i]);
}
diccionario_mod=datosOrdenados
// console.log(datosOrdenados);


tabla.innerHTML="";
// inventario_bases.sort((a, b) => a.age - b.age);
let indices = Object.values(diccionario_mod)

 if(indices.length>0){
    indices_leng=indices[0].length
    //    ciclo para añadir a la lista el contenido
    let valor_llaves = Object.keys(diccionario_mod);
    for (let index = 0; index < indices_leng; index++) {
        let fila_a="";
            valor_llaves.forEach(element => {
                if(element=="PRECIO")
                {
                    fila_a=fila_a+`<td >$${diccionario_mod[element][index]}</td>`;
                }else{
                     fila_a=fila_a+`<td >${diccionario_mod[element][index]}</td>`;
                }
            
            });
try{
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
  
//Se coloca el valor al final de la tabla
            tabla.append(añadir);
 }catch(error){
    console.log(error)
 }
        
    }
}

// for (let i=0;i<diccionario_mod.length; i++){
//     console.log(di)
// }
// switch (props.children[0].children[0].textContent) {
//   case "Cantidad":
//     inventario_bases.sort((a, b) => a.STOCK_ACTUAL - b.STOCK_ACTUAL);
   
//     break;
//     case "Descripcion":
//       inventario_bases.sort((a, b) => a.DESCRIPCION_MATERIAL.localeCompare(b.DESCRIPCION_MATERIAL));
//     break;
//     case "Marca":
//       inventario_bases.sort((a, b) => a.MARCA.localeCompare(b.MARCA));
//     break;
//     case "Modelo":
//       inventario_bases.sort((a, b) => a.MODELO.localeCompare(b.MODELO));
//     break;
//     case "Ubicacion":
//       inventario_bases.sort((a, b) => a.ESTANTE.localeCompare(b.ESTANTE));
//     break;
   
//   default:
//     break;
// }
// modelos=[]
// descripciones=[]
// for (let index = 0; index < inventario_bases.length; index++) {
  
//   descripciones.push(inventario_bases[index].DESCRIPCION_MATERIAL)
//   modelos.push(inventario_bases[index].MODELO)
// }
// let color=true; 
// // console.log(inventario_bases)
// for (let index = 0; index < inventario_bases.length; index++) {
 
//   crear_Tabla(inventario_bases[index])
//   colorear_tabla(tabla,color)
//   color=!color
// }
 }
}
   fecha_final.addEventListener("change",(event=>{
   
    if (fecha_final.value<fecha_inicio.value){
       
        fecha_final.value=dates.toISOString().substring(0,10);
        alert("La fecha debe ser mayor a la inicial")
    }else
    {
        reiniciar_tabla()
    }
 }))

var scrollBartabla =document.querySelector(".tabla");
   document.addEventListener('keydown', function(event) {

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