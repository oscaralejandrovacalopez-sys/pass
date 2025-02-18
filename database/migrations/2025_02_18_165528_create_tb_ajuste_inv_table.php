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
        Schema::create('tb_ajuste_inv', function (Blueprint $table) {
            $table->integer('ID_AJUSTE', true);
            $table->integer('ID_ADMIN')->index('r_ajuste_admin');
            $table->integer('ID_MATERIAL')->index('r_ajuste_material');
            $table->integer('ID_MES')->index('r_ajuste_mes');
            $table->decimal('CANTIDAD_AJUSTE', 10);
            $table->string('OBSERVACIONES_AJUSTE', 1000);
            $table->string('MOVIMIENTO', 50);
            $table->decimal('VALOR_REAL', 10);
            $table->decimal('VALOR_GUARDADO', 10);
            $table->decimal('DESFACE_CASH', 10, 3);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_ajuste_inv');
    }
};
