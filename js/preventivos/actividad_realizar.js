const cantidad_filas=document.querySelectorAll('.tabla_cuerpo tr').length;
const id_actividad=document.querySelector('.tabla').id;
const tiempo_ciclo_cargado=document.querySelector('.Numero_cargados').id;
const confirm_FIRMA=document.querySelector('#confirm_FIRMA');
console.log("tiempo_ciclo_cargado",tiempo_ciclo_cargado)
var tiempo_ciclo=parseInt(tiempo_ciclo_cargado)*60; // Convertir a número entero
// console.log(tiempo_ciclo)
var ctx;
const canvas = document.getElementById("miCanvas");

var contador_downtime=false
let countdown; // Referencia al setInterval
let countdown_downtime; // Referencia al setInterval
let remainingTime = 0; // Tiempo restante en segundos
let remainingTime_downtime = 0; // Tiempo restante en segundos
let isRunning = false;
var turno_r="Turno 0";
for (let index = 1; index < cantidad_filas; index++) {
    document.querySelectorAll('#checker'+index).forEach(chk => {
  chk.addEventListener('click', function () {
    console.log("checker"+index);
    const grupo = this.closest('#checker'+index).parentElement.parentElement.parentElement;
    // console.log(grupo)
    grupo.querySelectorAll('input[type="checkbox"]').forEach(c => {
        console.log(c)
      c.checked = true;
    });
    this.checked = false;
  });
});
   
}
function startTimer() {
    if (isRunning) return; // Evita múltiples inicios
    // const segundos_rest=40;
    // const minutesInput = 5;
    // const minutes = parseInt(minutesInput, 10);
    if (isNaN(tiempo_ciclo) || tiempo_ciclo < 0) {
        alert("Tiempo terminado para carga de datos, favor de finalizar la actividad");
        return;
    }

    // Si es la primera vez que se inicia, establecer tiempo
    if (remainingTime === 0) {
        // remainingTime = minutes * 60;
        remainingTime = tiempo_ciclo;
    }

    isRunning = true;
    countdown = setInterval(() => {
        if (remainingTime <= 0) {
            clearInterval(countdown);
            isRunning = false;
            // Se acabo el ciclo y no llego canastilla nueva:
            // aqui EMPIEZA a contar el tiempo perdido.
            // iniciar_downtime();
            return;
        }
        remainingTime--;
        if (remainingTime <= 300) {
           document.getElementById("timer").style.color="red";
        }
        updateDisplay();
        if (remainingTime <= 0) {
            clearInterval(countdown);
            isRunning = false;
            // iniciar_downtime();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(countdown);
    isRunning = false;
}

// Función para reiniciar el temporizador
function resetTimer() {
    clearInterval(countdown);
    clearInterval(countdown_downtime);
    isRunning = false;
    remainingTime = 0;
    updateDisplay();
    startTimer();
}

// Función para actualizar la pantalla
function updateDisplay() {
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    document.getElementById("timer").textContent =
        String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function inicializar(){
    updateDisplay();
    startTimer();
    // cargar_downtime_guardado();
}

// setInterval(visualizar_base_datos, 5000);
var ID_TABLA_TIEMPO_PREVENTIVO=0;
function obtenerHoraActual() {
    const ahora = new Date();
    const horas = String(ahora.getHours()).padStart(2, '0');   // HH
    const minutos = String(ahora.getMinutes()).padStart(2, '0'); // MM
    const segundos = String(ahora.getSeconds()).padStart(2, '0'); // SS
    return `${horas}:${minutos}:${segundos}`;
}
var ahora = new Date();
async function visualizar_base_datos(){
    await verificar_sesion_activa().then(async ({ID})=>{
        if(ID){
                await Query_obtener_t("../php/query_general/obtener_tabla.php",{consulta:`SELECT * FROM tb_tiempo_preventivo WHERE ID_REPORTE_MANTENIMIENTO= ${id_actividad} AND ID_USUARIO=${ID} AND FECHA_FIN IS NULL LIMIT 1`}).then(async respose=>{
                        if(respose.length){
                            let tiempo_INICIO = respose[0].FECHA_INICIO;
                            ID_TABLA_TIEMPO_PREVENTIVO = respose[0].ID_TIEMPO_PREVENTIVO;

                            // console.log("tiempo_INICIO", ahora, tiempo_INICIO);
                            let tiempo_consumido =parseInt( (ahora - new Date(tiempo_INICIO)) / 1000);
                            console.log("tiempo_consumido", tiempo_consumido);
                            if(tiempo_consumido>3000000)
                              {
                                alert("Tiempo de actividad excedido, favor de llamar a sistemas");
                                return;
                            }
                            tiempo_ciclo=tiempo_ciclo-tiempo_consumido;
                            // console.log("tiempo_ciclo", tiempo_ciclo);
                          
                            setTimeout(inicializar, 2000);

                        }
                })
        }
    })
  }
  visualizar_base_datos();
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
      var first_click=false;
    var first_click_2=false;
    window.addEventListener("resize", ()=>{
      first_click=false;
      first_click_2=false;
        // ajustarCanvas(canvas);
        // ajustarCanvas(canvas_proveedor);

    })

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
const anadir_nuevo_firma=document.querySelector('#anadir_nuevo_firma');
    anadir_nuevo_firma.addEventListener("click",async function(e){
        e.preventDefault();
        if(first_click_2==true || first_click==true){
        await verificar_sesion_activa().then(async ({ID})=>{  
             if(ID){
              let comentarios_input=document.querySelector('#comentarios_input').value;
              let seleccion_inputs_length=document.querySelectorAll('.tabla_cuerpo input[type="checkbox"]').length;
              const seleccion_inputs = document.querySelectorAll('.tabla_cuerpo input[type="checkbox"]:not(:checked)');
              const inputs_text = document.querySelectorAll('.tabla_cuerpo input[type="text"]');
              if(seleccion_inputs.length==0 || seleccion_inputs_length/2!=seleccion_inputs.length){
                alert("Favor de seleccionar los registros correctamente y llenar los campos de texto");
                return;
              }
              await canva_blob(canvas).then(async(blob)=>{
      let formData = new FormData();
       if(blob){
          // console.log(seleccion_inputs)
          // console.log(inputs_text)
          let datos_json_text = {};
          let datos_json_inputs = {};
          let datos_subir={}
            seleccion_inputs.forEach((input, index) => {
                const inputcheck = seleccion_inputs[index];

                // console.log("inputcheck", inputcheck.id, inputcheck.className);
                datos_json_inputs[inputcheck.id] = inputcheck.className;
          });
          inputs_text.forEach((input, index) => {
                datos_json_text[index] = input.value;

          });
          datos_json_text["comentarios_input"]=comentarios_input;
          Object.assign(datos_subir, datos_json_text, datos_json_inputs);

          // console.log("datos_json_text", datos_json_text);
          // console.log("datos_json_inputs", datos_json_inputs);
          formData.append('datos_subir', JSON.stringify(datos_subir));
          // formData.append('datos_json_inputs', JSON.stringify(datos_json_inputs));
             formData.append('imagen', blob, 'imagen.jpg'); 
            //  blob_convert="";
             formData.append('actualizar',`UPDATE tb_tiempo_preventivo set REALIZADO_TECNICO=1, FIRMA=:a,DATOS_INPUTS = :b
 WHERE ID_REPORTE_MANTENIMIENTO= ${id_actividad} AND ID_USUARIO=${ID} AND FECHA_FIN IS NULL;`)
//               const formObject = Object.fromEntries(formData.entries());
// console.log(formObject);
              // formData.append('datos_json_text',`${}`)
              // formData.append('datos_json_inputs',`${}`)    


            await fetch('../php/preventivos/subir_firma_prev.php', {
              method: 'POST',
              body:  formData
            }).then((data)=>{
            return data.json();
            }).then((respose)=>{
                console.log(respose)

            return respose;
            }).then((algo)=>{
            console.log(algo)
             ajustarCanvas(canvas)
              console.log("formData",formData)

            alert("Firma guardada correctamente");
            window.close();
            })   
          }
    
    })
               
        }
        })
      }
      })
    
      function Limpiar_canva(){
 first_click=false;
      first_click_2=false;
  ajustarCanvas(canvas)
  //  ajustarCanvas(canvas_proveedor)
}

// async function canva_blob_2(document_canva) {
//     return new Promise((resolve, reject) => {

//         document_canva.toBlob((blob) => {

//             if (!blob) {
//                 reject(new Error("No se pudo convertir a Blob"));
//                 return;
//             }

//             console.log("Blob generado:", blob);
//             console.log("Tipo:", blob.type);
//             console.log("Tamaño:", blob.size);

//             resolve(blob);

//         }, "image/jpeg", 0.95);
//     });
// }