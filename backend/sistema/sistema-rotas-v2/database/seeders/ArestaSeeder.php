<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ArestaSeeder extends Seeder
{
    public function run(): void
    {
        // Buscar os IDs das estantes
        $estantes = DB::table('estantes')
            ->pluck('id', 'codigo');

        // Conexões entre as estantes
        // Grafo não direcionado
        // Distâncias em metros
        // Apenas conexões horizontais e verticais

        $arestas = [
            // Entrada
            ['ENTRADA', 'E01', 2],

            // Corredores horizontais - Linha 1
            ['E01', 'E02', 4],
            ['E02', 'E03', 4],
            ['E03', 'E04', 4],
            ['E04', 'E05', 4],

            // Corredores horizontais - Linha 2
            ['E06', 'E07', 4],
            ['E07', 'E08', 4],
            ['E08', 'E09', 4],
            ['E09', 'E10', 4],

            // Corredores horizontais - Linha 3
            ['E11', 'E12', 4],
            ['E12', 'E13', 4],
            ['E13', 'E14', 4],
            ['E14', 'E15', 4],

            // Corredores horizontais - Linha 4
            ['E16', 'E17', 4],
            ['E17', 'E18', 4],
            ['E18', 'E19', 4],
            ['E19', 'E20', 4],

            // Corredores verticais - Coluna 1
            ['E01', 'E06', 3],
            ['E06', 'E11', 3],
            ['E11', 'E16', 3],

            // Corredores verticais - Coluna 2
            ['E02', 'E07', 3],
            ['E07', 'E12', 3],
            ['E12', 'E17', 3],

            // Corredores verticais - Coluna 3
            ['E03', 'E08', 3],
            ['E08', 'E13', 3],
            ['E13', 'E18', 3],

            // Corredores verticais - Coluna 4
            ['E04', 'E09', 3],
            ['E09', 'E14', 3],
            ['E14', 'E19', 3],

            // Corredores verticais - Coluna 5
            ['E05', 'E10', 3],
            ['E10', 'E15', 3],
            ['E15', 'E20', 3]
        ];

        // Inserir arestas utilizando os IDs
        foreach ($arestas as $aresta) {
            DB::table('arestas')->insert([
                'estante_origem_id' => $estantes[$aresta[0]],
                'estante_destino_id' => $estantes[$aresta[1]],
                'distancia' => $aresta[2],
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }
    }
}