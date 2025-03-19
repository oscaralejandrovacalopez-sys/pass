// $(function () {
//     // $('#modal').modal('hidden');
//  });
//  let mymodal=new bootstrap.Modal(document.querySelector('.modal'),{
//     backdrop:true
//  }) 

// $("#ayuda_dialog").on('hide.bs.modal', function () {
//     console.log("s")
//     boton_añadir.focus();
//   });
  $( ".ayuda_button" ).on( "focus", function() {
   $(".ayuda_button").blur();
  } );
  $( ".añadirProduct" ).on( "focus", function() {
    $(".añadirProduct").blur();
   } );
   $( ".confirmarSalida" ).on( "focus", function() {
    $(".confirmarSalida").blur();
   } );
 

