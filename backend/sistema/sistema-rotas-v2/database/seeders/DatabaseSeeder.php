<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            FuncionarioSeeder::class,
            EstanteSeeder::class,
            ProdutoSeeder::class,
            ArestaSeeder::class
        ]);
    }
}