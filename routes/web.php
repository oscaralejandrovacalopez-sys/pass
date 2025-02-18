<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Materiales;
use App\Http\Controllers\Sesion\autenticar;
use App\Models\tb_materiales;

Route::get('/api/material/',[Materiales::class,'show']);
// Route::get('/p',function(){
//     // $tb_material=new tb_materiales();
//     $tb_material=tb_materiales::all();
//     return $tb_material;
// });[autenticar::class,'create']
// Route::get('/', function () {
//     return view('index');
// });
Route::get('/login_pass', [autenticar::class,'create']);
Route::post('/logins', [autenticar::class,'start'])->name('logins');



Route::get('/dashboard', function () {
    return view('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
