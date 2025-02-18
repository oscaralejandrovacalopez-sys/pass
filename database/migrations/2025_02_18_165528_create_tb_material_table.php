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
        Schema::create('tb_material', function (Blueprint $table) {
            $table->integer('ID_MATERIAL', true);
            $table->integer('ID_UBICACION')->nullable()->index('r_material_ubicacion');
            $table->string('DESCRIPCION_MATERIAL', 1000)->nullable();
            $table->string('MARCA', 100)->nullable();
            $table->string('MODELO', 100)->nullable();
            $table->string('TIPO_REFACCION', 50)->nullable();
            $table->string('CLIENTE', 100)->nullable();
            $table->integer('TIEMPO_ENTREGA')->nullable();
            $table->string('CRICTICIDAD', 50)->nullable();
            $table->decimal('STOCK_ACTUAL', 10)->nullable();
            $table->integer('STOCK_MINIMO')->nullable();
            $table->integer('PUNTO_REORDEN')->nullable();
            $table->decimal('STOCK_OPTIMO', 10)->nullable();
            $table->integer('STOCK_MAXIMO')->nullable();
            $table->string('UNIDAD_MATERIAL', 100)->nullable();
            $table->decimal('COSTO_UNITARIO', 10, 3)->nullable();
            $table->decimal('CONSUMO_MES', 10)->nullable();
            $table->integer('TIEMPO_CONSUMO')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_material');
    }
};
