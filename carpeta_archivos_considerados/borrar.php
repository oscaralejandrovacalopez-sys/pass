<?php

$mes=date('n');
$dia=date('j');
$yearss=date('Y');
//1 lunes 7 domingo
$dia_semana=date('N');
$mes2=$mes-1;
echo $mes2;
echo $dia;
echo $yearss;

// $receiver = "LIS20110737@irapuato.tecnm.mx";
// $subject = "Email Test via PHP using Localhost";
// $body = "Hi, there...This is a test email send from Localhost.";
// $sender = "From:gallardo.ne.pe@gmail.com";
// // try {
// //     // Code that may throw an exception
// //     mail($receiver, $subject, $body, $sender);
// // } catch (Exception $e) {
// //     // Code to handle the exception
// //     echo 'Caught exception: ',  $e->getMessage(), "\n";
// //  }
// // echo mail($receiver, $subject, $body, $sender);
//  if(mail($receiver, $subject, $body, $sender)){
//     echo "Email sent successfully to $receiver";
// }else{
//     echo "Sorry, failed while sending mail!";
// }

// // $message="hola";
// // $success = mail('gallardo.ne.pe@gmail.com', 'My Subject', $message);
// // if (!$success) {
// //     $errorMessage = error_get_last();
// // }

?>
