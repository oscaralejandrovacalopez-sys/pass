const form = document.querySelector("body");
var tabla=form.querySelector(".tabla_cuerpo");
const boton_añadir=form.querySelector(".añadirProduct");
var descripciones=[];
var consumibles=[]
const input_busqueda=form.querySelector(".input_actualizar");
var updateButton_nuevo = document.getElementById("anadir_nuevo");
const campos_req=form.querySelector("#Entrada_form").querySelectorAll('[required]')

const campos_req_proveedor=form.querySelector("#firma_entrega").querySelectorAll('[required]')
   let valor_box_drop=document.querySelector(".lista_departamento");
   valor_box_drop.addEventListener("click",(event)=>{
    let valor_puesto=event.target.textContent;
    document.querySelector(".button_departamento").textContent=valor_puesto
   })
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
  //  color_aviso(fila,i)
     }
}

  updateButton_nuevo.addEventListener("click", async function (event) {
      // Se pierde el focus
      updateButton_nuevo.blur()
         let values_campos=[]
      for (let index = 0; index < campos_req.length; index++) {
         // Si algun campo no esta llenado salta una alerta
         if(!campos_req[index].value){
            alert("Rellene todos los campos")
            event.preventDefault();
            return;
         }
         // Cuando la clase sea esta se agrega su id
            values_campos.push(campos_req[index].value)

      }
    await verificar_sesion_activa().then(async ({ID,almacen})=>{
     let id=ID
     Query_obtener_t("./php/peticiones_soc/obtener_tabla_soc.php",{ ID_ADMIN:id,consulta:`
              SELECT * FROM tb_area_siam where N_NOMINA_R=${values_campos[1]};
  `})
  .then(async Response=>
    {
      // let firma=imagen
            //Seleccionar el material nuevo
    //  console.log(respose)})
    console.log(Response)
    if (Response.length){
        alert("Este numero de nomina ya existe!");
    }else{

      await canva_blob(canvas).then(async(blob)=>{
      let formData = new FormData();
      if(blob){
             formData.append('imagen', blob, 'imagen.jpg'); 
            //  blob_convert="";
             formData.append('consulta',`
              INSERT INTO tb_area_siam (NOMBRE_AREA,NOMBRE_REPRESENTANTE,FIRMA_REPRESENTANTE,CARGO_REPRESENTANTE,N_NOMINA_R,PASSWORD_FIRMA)
            VALUES ('${document.querySelector(".button_departamento").textContent}','${values_campos[0]}',:b,'${document.querySelector(".button_puesto").textContent}','${values_campos[1]}',:password);`)
              formData.append('password',`${values_campos[2]}`)    
            await fetch('./php/peticiones_soc/Subir_usuario_firma.php', {
              method: 'POST',
              body:  formData
            }).then((data)=>{
            return data
            }).then((respose)=>{
            return respose;
                // console.log(respose)
            }).then((algo)=>{
            console.log(algo)
             ajustarCanvas(canvas)
            alert("Usuario subido correctamente");
            location.reload()
            })   
          }
        }
      )}
    }) 
  })
}) 
    
function Limpiar_canva(){
 first_click=false;
      first_click_2=false;
  ajustarCanvas(canvas)
   ajustarCanvas(canvas_proveedor)
}
// document.querySelector("#limpiar_canva").addEventListener("click",()=>{
//   ajustarCanvas()
// })
 verificar_sesion_activa().then(async ({ID,almacen})=>{
  let id=ID
  let separar_almacen=almacen.split(",");
  separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)})
//   Query_obtener_t
  Query_obtener_t("./php/peticiones_soc/obtener_tabla_soc.php",{ ID_ADMIN:id,consulta:`
   SELECT d.NOMBRE_AREA, d.NOMBRE_REPRESENTANTE,c.idSupplier,e.nombreComercial,b.*,a.ID_FACTURAS_SIAM,a.ID_AREA,a.NOMBRE_RECEPCION,a.HORA_RECEPCION,
   a.FECHA_RECEPCION,a.HORA_ENTREGA,a.FECHA_ENTREGA
   FROM tb_facturas_siam AS a INNER JOIN facturas b ON b.idOrden=a.ID_PO INNER JOIN 
   compras c ON c.idPo=b.idOrden LEFT JOIN tb_area_siam d ON a.ID_AREA=d.ID_AREA 
   INNER JOIN proveedor e ON e.idSupplier=c.idSupplier ORDER BY c.fechaPo DESC;
   `}).then(respose=>{
    // b.idInvoice=a.ID_FACTURAS
    console.log(respose)
               if (respose.length){
    inventario_bases=respose;
    console.log(respose.length)
    for (let index = 0; index < respose.length; index++) {
        crear_Tabla(respose[index])
      }
    } 
    else{
       crear_Tabla(respose)
    }
    colorear_tabla(false)
             })
// Query_obtener_t("./php/peticiones_soc/obtener_tabla_soc.php",{ ID_ADMIN:id,consulta:`
//    SELECT * from tb_area_siam; 
//    `}).then(respose=>{
//     console.log(respose)
//     if (respose.length){

//     } 
            //  })


  })
var fila_mod=0;
function proveedor_firma(event){
 fila_mod=event.parentElement.parentElement.id
console.log(event.parentElement.parentElement.id)

}
async function subir_firma_proveedor(){
   let values_campos=[]
      for (let index = 0; index < campos_req_proveedor.length; index++) {
         // Si algun campo no esta llenado salta una alerta
         if(!campos_req_proveedor[index].value){
            alert("Rellene todos los campos")
            event.preventDefault();
            return;
         }
         // Cuando la clase sea esta se agrega su id
            values_campos.push(campos_req_proveedor[index].value)

      }

      await verificar_sesion_activa().then(async ({ID,almacen,privilegios})=>{
     let id=ID
      // let firma=imagen
            //Seleccionar el material nuevo
    //  console.log(respose)})
        console.log(fila_mod)
      await canva_blob(canvas_proveedor).then(async(blob)=>{
      let formData = new FormData();
      if(blob){
             formData.append('imagen', blob, 'imagen.jpg'); 
            //  blob_convert="";
             formData.append('actualizar_imagen',`
              update tb_facturas_siam set NOMBRE_RECEPCION='${values_campos[0]}', FIRMA_RECEPCION=:b ,HORA_RECEPCION=CURRENT_TIME(), FECHA_RECEPCION=CURRENT_DATE() where ID_FACTURAS_SIAM=${fila_mod};`) 
            await fetch('./php/peticiones_soc/Subir_usuario_firma.php', {
              method: 'POST',
              body:  formData
            }).then((data)=>{
              console.log(data.json())
            return data
            }).then((respose)=>{

            return respose;
                // console.log(respose)
            }).then((algo)=>{
            console.log(algo)
             ajustarCanvas(canvas)
             ajustarCanvas(canvas_proveedor)
            alert("Firma registrada");
            Recargar_fila(id)
            })   
          }
        }
      )
    }
    )



}

function crear_Tabla(tabla_in){
 
   //Declarar la variable con los valores de la fila
       var fila_a=`
    
    <td scope="row" style="background-color: #e7d9d9ff;
    left: 0;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;" id="${tabla_in.idInvoice}">${tabla_in.numFactura}</td>
    <td style="background-color: #dee3ecff;
    left: 150px;
    z-index: 0;
    flex-shrink: 0;
    position: -webkit-sticky;
    position: sticky;" class="almacen_id" id="${tabla_in.idOrden}">000${tabla_in.idOrden}-000-PO</td>
    <td id="${tabla_in.idSupplier}">${tabla_in.nombreComercial}</td>
    <td>${(tabla_in.NOMBRE_RECEPCION==null)? "------":tabla_in.NOMBRE_RECEPCION}</td>
    <td ><button class="btn btn-success" onclick="proveedor_firma(this)" id="firma_recepcion" data-bs-toggle="modal" data-bs-target="#firma_entrega">FIRMAR</button></td>
     <td>${(tabla_in.HORA_RECEPCION==null)? "------":tabla_in.HORA_RECEPCION}</td>
     <td>${(tabla_in.FECHA_RECEPCION==null)? "------":tabla_in.FECHA_RECEPCION}</td>
     <td id="${(tabla_in.ID_AREA ==null)?"NA":tabla_in.ID_AREA}">${(tabla_in.NOMBRE_AREA==null)?"-----":tabla_in.NOMBRE_AREA}</td>
      <td>${(tabla_in.NOMBRE_REPRESENTANTE==null)?"------":tabla_in.NOMBRE_REPRESENTANTE}</td>
       <td><button class="btn btn-success" onclick="proveedor_firma(this)" id="Nuevo_producto" data-bs-toggle="modal" data-bs-target="#firma_recibido">FIRMAR</button></td>
           <td>${(tabla_in.HORA_ENTREGA==null)? "------":tabla_in.HORA_ENTREGA}</td>
     <td>${(tabla_in.FECHA_ENTREGA==null)? "------":tabla_in.FECHA_ENTREGA}</td>
     `
try{
    //   
    // <td>${tabla_in.SOBRENOMBRE}</td>
    // <td>${tabla_in.TIPO_REFACCION}</td>
    // <td>${tabla_in.CLIENTE}</td>
    // <td>${tabla_in.TIEMPO_ENTREGA}</td>
    //  <td>${tabla_in.TIEMPO_DIAS} dias</td>
    // <td id="${tabla_in.ID_MATERIAL}" class="id_mat_eliminar"><button class="btn btn-success" id="Nuevo_producto" onclick="cargar_datos(this)" data-bs-toggle="modal" data-bs-target="#Entrada_form">Editar</button></td>
    // <td style="max-width:50px" class="eliminar_P"> 
    //              <button  class="button_eliminar" onclick="cargar_eliminacion(this)" data-bs-toggle="modal" data-bs-target="#añadirDialog">
    //              Borrar
    //              </button>
    // </td>
   //añadir fila
   var añadir=document.createElement("tr");
   añadir.innerHTML=fila_a;
   añadir.id=tabla_in.ID_FACTURAS_SIAM;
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

var ctx;
    const canvas_proveedor = document.getElementById("area_proveedor");
   const canvas = document.getElementById("miCanvas");
  

    let dibujando = false;

     function ajustarCanvas(area_canvas) {
        ctx = area_canvas.getContext("2d");
      const rect = area_canvas.getBoundingClientRect();
      area_canvas.width = rect.width;
      area_canvas.height = rect.height;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#1F4675";
    }
    // console.log(canvas.getBoundingClientRect())
      //    canvas.width = 200
      // canvas.height = 200;
     
      
    var first_click=false;
    var first_click_2=false;
    window.addEventListener("resize", ()=>{
      first_click=false;
      first_click_2=false;
        // ajustarCanvas(canvas);
        // ajustarCanvas(canvas_proveedor);

        
    });
     
     function getPos(e,area_canvas) {
      const rect = area_canvas.getBoundingClientRect();
      if (e.touches && e.touches[0]) {
        // Evento táctil
        return {
          x: e.touches[0].clientX - rect.left,
          y: e.touches[0].clientY - rect.top
        };
      } else {
        // Evento de mouse
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        };
      }
    }

    canvas.addEventListener("mousedown", (e) => {
      if(!first_click){
ajustarCanvas(canvas)
first_click_2=false;
first_click=true
      }
      dibujando = true;
      const pos = getPos(e,canvas);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    });

    canvas.addEventListener("mousemove", (e) => {
      if (!dibujando) return;
      const pos = getPos(e,canvas);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    });

    ["mouseup", "mouseleave"].forEach(evt =>
      canvas.addEventListener(evt, () => dibujando = false)
    );

    // Limpiar con tecla C
    document.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() === "c") {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    });
    


 canvas.addEventListener("touchstart", (e) => {
    if(!first_click){
ajustarCanvas(canvas)
first_click_2=false;
first_click=true
      }
      e.preventDefault();
      dibujando = true;
      const pos = getPos(e,canvas);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    }, { passive: false });

    canvas.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (!dibujando) return;
      const pos = getPos(e,canvas);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }, { passive: false });
     canvas.addEventListener("touchend", () => {
      dibujando = false;
    });


    canvas_proveedor.addEventListener("mousedown", (e) => {
      if(!first_click_2){
ajustarCanvas(canvas_proveedor)
  first_click=false;
first_click_2=true
      }
      dibujando = true;
      const pos = getPos(e,canvas_proveedor);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    });

    canvas_proveedor.addEventListener("mousemove", (e) => {
      if (!dibujando) return;
      const pos = getPos(e,canvas_proveedor);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    });

    ["mouseup", "mouseleave"].forEach(evt =>
      canvas_proveedor.addEventListener(evt, () => dibujando = false)
    );

    // Limpiar con tecla C
    document.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() === "c") {
        ctx.clearRect(0, 0, canvas_proveedor.width, canvas_proveedor.height);
      }
    });
    


 canvas_proveedor.addEventListener("touchstart", (e) => {
    if(!first_click_2){
ajustarCanvas(canvas_proveedor)
  first_click=false;
first_click_2=true
      }
      e.preventDefault();
      dibujando = true;
      const pos = getPos(e,canvas_proveedor);
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    }, { passive: false });

    canvas_proveedor.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (!dibujando) return;
      const pos = getPos(e,canvas_proveedor);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }, { passive: false });
     canvas_proveedor.addEventListener("touchend", () => {
      dibujando = false;
    });

const campos_req_area=form.querySelector("#firma_recibido").querySelectorAll('[required]')
async function subir_firma_area(){

  let values_campos=[]
      for (let index = 0; index < campos_req_area.length; index++) {
         // Si algun campo no esta llenado salta una alerta
         if(!campos_req_area[index].value){
            alert("Rellene todos los campos")
            event.preventDefault();
            return;
         }
         // Cuando la clase sea esta se agrega su id
            values_campos.push(campos_req_area[index].value)
            campos_req_area[index].value="";

      }

      await verificar_sesion_activa().then(async ({ID,almacen})=>{
     let id=ID
      // let firma=imagen
            //Seleccionar el material nuevo
    //  console.log(respose)})
     Query_obtener_t("./php/peticiones_soc/firmar_po_soc.php",{ ID_ADMIN:id,consulta:`
      update tb_facturas_siam set ID_AREA=:area,HORA_ENTREGA=CURRENT_TIME(), FECHA_ENTREGA=CURRENT_DATE() where ID_FACTURAS_SIAM=${fila_mod};
      `,nomina:values_campos[0],contrasena:values_campos[1]}).then(respose=>{
          alert(respose)
          Recargar_fila(id)
         
             })
    }
      )

}

function Recargar_fila(id){
 let fila_modificada=document.querySelector(`.tabla_cuerpo [id='${fila_mod}']`).children;
            Query_obtener_t("./php/peticiones_soc/obtener_tabla_soc.php",{ ID_ADMIN:id,consulta:`
   SELECT d.NOMBRE_AREA, d.NOMBRE_REPRESENTANTE,c.idSupplier,e.nombreComercial,b.*,a.ID_FACTURAS_SIAM,a.ID_AREA,a.NOMBRE_RECEPCION,a.HORA_RECEPCION,
   a.FECHA_RECEPCION,a.HORA_ENTREGA,a.FECHA_ENTREGA
   FROM tb_facturas_siam AS a INNER JOIN facturas b ON b.idOrden=a.ID_PO INNER JOIN 
   compras c ON c.idPo=b.idOrden LEFT JOIN tb_area_siam d ON a.ID_AREA=d.ID_AREA 
   INNER JOIN proveedor e ON e.idSupplier=c.idSupplier WHERE ID_FACTURAS_SIAM=${fila_mod} ORDER BY c.fechaPo DESC;
   `}).then(respose=>{
    fila_modificada[0].textContent=respose[0].numFactura
     fila_modificada[1].textContent="000"+respose[0].idOrden+"-000-PO"
      fila_modificada[2].textContent=respose[0].nombreComercial
       fila_modificada[3].textContent=`${(respose[0].NOMBRE_RECEPCION==null)? "------":respose[0].NOMBRE_RECEPCION}`
        fila_modificada[5].textContent=`${(respose[0].HORA_RECEPCION==null)? "------":respose[0].HORA_RECEPCION}`

         fila_modificada[6].textContent=`${(respose[0].FECHA_RECEPCION==null)? "------":respose[0].FECHA_RECEPCION}`
          fila_modificada[7].textContent=`${(respose[0].NOMBRE_AREA==null)?"-----":respose[0].NOMBRE_AREA}`
          fila_modificada[8].textContent=`${(respose[0].NOMBRE_REPRESENTANTE==null)?"------":respose[0].NOMBRE_REPRESENTANTE}`
          fila_modificada[10].textContent=`${(respose[0].HORA_ENTREGA==null)? "------":respose[0].HORA_ENTREGA}`
          fila_modificada[11].textContent=`${(respose[0].FECHA_ENTREGA==null)? "------":respose[0].FECHA_ENTREGA}`
            
   })
}