<?php
function my_callback_function() {
    echo 'hello world!', PHP_EOL;
}

// Un ejemplo de método de retrollamada
// class MyClass {
//     static function myCallbackMethod() {
//         echo 'Hello World!', PHP_EOL;
//     }
// }

// Tipo 1 : Función de retrollamada simple
call_user_func('my_callback_function');

?>