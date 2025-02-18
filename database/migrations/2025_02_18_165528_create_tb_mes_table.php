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
        Schema::create('tb_mes', function (Blueprint $table) {
            $table->integer('ID_MES', true);
            $table->integer('DIA');
            $table->integer('MES');
            $table->integer('YEAR');
            $table->tinyInteger('DIA_SEMANA');

            $table->unique(['DIA', 'MES', 'YEAR'], 'dia');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tb_mes');
    }
};
