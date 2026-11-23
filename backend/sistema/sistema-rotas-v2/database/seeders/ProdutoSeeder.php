<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProdutoSeeder extends Seeder
{
    public function run(): void
    {
        // Buscar os IDs das estantes
        $estantes = DB::table('estantes')
            ->pluck('id', 'codigo');

        // Cadastrar produtos
        $produtos = [
            ['Teclado', 20, 'E01'],
            ['Mouse', 35, 'E02'],
            ['Monitor', 12, 'E03'],
            ['Headset', 25, 'E04'],
            ['Webcam', 18, 'E05'],
            ['Microfone', 15, 'E06'],
            ['Controle', 30, 'E07'],
            ['Caixa de Som', 10, 'E08'],
            ['Notebook', 8, 'E09'],
            ['Impressora', 7, 'E10'],
            ['SSD', 40, 'E11'],
            ['HD Externo', 22, 'E12'],
            ['Memória RAM', 50, 'E13'],
            ['Placa de Vídeo', 9, 'E14'],
            ['Processador', 16, 'E15'],
            ['Placa-Mãe', 14, 'E16'],
            ['Fonte', 24, 'E17'],
            ['Gabinete', 11, 'E18'],
            ['Roteador', 19, 'E19'],
            ['Switch de Rede', 13, 'E20']
        ];

        foreach ($produtos as $produto) {
            DB::table('produtos')->insert([
                'nome' => $produto[0],
                'quantidade' => $produto[1],
                'estante_id' => $estantes[$produto[2]],
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }
    }
}