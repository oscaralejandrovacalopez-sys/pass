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
        Schema::create('tb_pedido_salida', function (Blueprint $table) {
            $table->integer('ID_PEDIDO_SALIDA', true);
            $table->integer('ID_ADMIN')->index('r_salida_admin');
            $table->integer('ID_USUARIO')->index('r_salida_usuario');
            $table->integer('ID_MATERIAL')->index('r_salida_material');
            $table->integer('ID_MES')->index('r_salida_mes');
            $table->decimal('CANTIDAD_SOLICITADA', 10);
            $table->decimal('PRECIO_PEDIDO', 10, 3);
            $table->string('AREA_SOLICITANTE', 100);
            $table->string('LINEA', 50);
            $table->string('PROYECTO', 100);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_pedido_salida');
    }
};
