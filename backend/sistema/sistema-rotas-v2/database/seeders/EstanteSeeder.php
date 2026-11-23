<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EstanteSeeder extends Seeder
{
    public function run(): void
    {
        // Entrada do estoque
        DB::table('estantes')->insert([
            'codigo' => 'ENTRADA',
            'created_at' => now(),
            'updated_at' => now()
        ]);

        // Cadastrar 20 estantes
        for ($i = 1; $i <= 20; $i++) {
            DB::table('estantes')->insert([
                'codigo' => 'E' . str_pad($i, 2, '0', STR_PAD_LEFT),
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }
    }
}