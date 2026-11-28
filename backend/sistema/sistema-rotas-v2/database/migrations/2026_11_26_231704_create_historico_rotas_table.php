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
        Schema::table('historico_rotas', function (Blueprint $table) {
            $table->id();

            $table->foreignId('funcionario_id')
                ->constrained('funcionarios')
                ->cascadeOnDelete();//Apagar o funcionários tbm apagará suas rotas, assim não dará inconsistência no banco, mas tbm será ruim pq excluirá os históricos daquele usuário

            $table->json('produtos');
            $table->string('inicio');
            $table->json('rota');
            $table->decimal('distancia_total', 10, 2);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('historico_rotas', function(Blueprint $table) {
            $table->dropColumn(['produtos', 'inicio']);
        });
    }
}
?>