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
        Schema::create('tb_pedido_entrada', function (Blueprint $table) {
            $table->integer('ID_PEDIDO_ENTRADA', true);
            $table->integer('ID_ADMIN')->index('r_entrada_admin');
            $table->integer('ID_MATERIAL')->index('r_entrada_material');
            $table->integer('ID_MES')->index('r_entrada_mes');
            $table->decimal('UNIDADES_NUEVAS', 10);
            $table->decimal('VALOR_UNITARIO_ENTRADA', 10, 3);
            $table->string('PROVEEDOR', 200)->nullable();
            $table->string('RFQ', 200)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_pedido_entrada');
    }
};
