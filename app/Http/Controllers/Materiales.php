<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\tb_materiales;

class Materiales extends Controller
{
    //
    public function show(){
        // return view('info_materiales');
        $tb_material=tb_materiales::all();
        return $tb_material;
        // return "g";
    }
}
