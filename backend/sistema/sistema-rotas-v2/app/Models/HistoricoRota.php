<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;


class HistoricoRota extends Model
{
    protected $table = 'historico_rotas';

    protected $fillable = [
        'funcionario_id',
        'produtos',
        'inicio',
        'rota',
        'distancia_total'
    ];

    protected $casts = [//transforma o array da rota em json, para armazenar no mysql e seja possível fazer a conversão inversa na consulta
        'produtos' => 'array',
        'rota' => 'array'
    ];
}
