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
        Schema::create('tb_ubicacion', function (Blueprint $table) {
            $table->integer('ID_UBICACION', true);
            $table->integer('NIVEL_ESTANTE');
            $table->string('LETRA_ESTANTE', 100);
            $table->string('NUMERO_ESTANTE', 100);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_ubicacion');
    }
};
