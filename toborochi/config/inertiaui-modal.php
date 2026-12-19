<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Redirector extendido de Inertia Modal
    |--------------------------------------------------------------------------
    |
    | Se desactiva porque Toborochi usa la API REST como fuente principal para
    | Patujú y el alias personalizado rompe la respuesta JSON de autenticación
    | con la versión actual de Laravel.
    |
    */

    'bind_extended_redirector' => false,

];
