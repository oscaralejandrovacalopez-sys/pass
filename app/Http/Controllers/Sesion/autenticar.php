<?php

namespace App\Http\Controllers\Sesion;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;

class autenticar extends Controller
{
    public function create()
    {
        return view('index');
        // return "hola";
    }
    public function start(Request $request):RedirectResponse
    {
        // return view('navigation.info_maleriales');
        //return "hola";

        return redirect()->intended(route('navigation.info_materiales', absolute: false));
    }
}
