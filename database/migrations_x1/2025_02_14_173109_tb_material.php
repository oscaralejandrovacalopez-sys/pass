<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
   
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create("tb_material",function(Blueprint $table){
            $table->id();
            $table->integer("ID_UBICACION");
            $table->string("DESCRIPCION_MATERIAL");
            $table->string("MARCA");
            $table->string("MODELO");
            $table->string("TIPO_REFACCION");
            $table->string("CLIENTE");
            

        }
    );

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
