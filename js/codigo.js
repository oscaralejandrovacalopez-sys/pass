//verificar que hay sesion iniciada
// let descripciones=[]
const svge=document.querySelector(".Codigos");
// const data={}
// for (let index = 1000000; index < 1001046; index++) {
//       const svgNS = 'http://www.w3.org/2000/svg'
//     let svgElement = document.createElementNS(svgNS, 'svg')
//     JsBarcode(svgElement, index, {
//     format: "EAN8"
// });
// // console.log(data);

// svge.append(svgElement)
    
// }

verificar_sesion_activa().then(async ({ID,almacen})=>{
   let id=ID
    let separar_almacen=almacen.split(",");
         separar_almacen=separar_almacen.map((dato)=> {return parseInt(dato)});
    Query_obtener_t("./php/query_general/obtener_tabla.php",{ ID_ADMIN:id,consulta:`
SELECT ID_MATERIAL,DESCRIPCION_MATERIAL,MODELO
 FROM 
    tb_material INNER JOIN tb_ubicacion ON 
    tb_ubicacion.ID_UBICACION=tb_material.ID_UBICACION WHERE MATERIAL_ACTIVO=1 AND ID_ALMACEN IN (${separar_almacen}) ORDER BY ID_MATERIAL asc
`}).then(respose=>{
        //si es array se hace con ciclo y si no, solo se llama la primera
 console.log(respose)
 const svgNS = 'http://www.w3.org/2000/svg'
 if (respose.length){

    inventario_bases=respose
    for (let index = 0; index < respose.length; index++) {
       //meter todos los datos de los materiales dentro de un array
    //    descripciones.push(respose[index].DESCRIPCION_MATERIAL);
    let text =document.createElement('label');
    let textmodel =document.createElement('label');
    let diva =document.createElement('div');
    diva.className="no-break";
    text.textContent=respose[index].DESCRIPCION_MATERIAL;
    textmodel.textContent=`(${(respose[index].MODELO)?respose[index].MODELO:"N/A"})`
    textmodel.id="Modelo_texto";
 //    diva.append(svge)
  
           let svgElement = document.createElementNS(svgNS, 'svg')
           
           JsBarcode(svgElement, respose[index].ID_MATERIAL, {
           format: "EAN8"});
          
           diva.append(svgElement);
           let divObjeto =document.createElement('div');
           divObjeto.id="Texto_label";
           divObjeto.append(text);
           divObjeto.append(textmodel);
           diva.append(divObjeto);
            svge.append(diva)
    }
 }else{
    descripciones.push(respose.DESCRIPCION_MATERIAL);
    inventario_bases.push(respose)
 }})})