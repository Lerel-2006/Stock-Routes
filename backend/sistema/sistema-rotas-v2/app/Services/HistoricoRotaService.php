<?php

    namespace App\Services;

    use App\Models\HistoricoRota;

    class HistoricoRotaService {
        
         public function salvarHistorico(array $rota) : void {
            HistoricoRota::create($rota);
        }

        public function lerHistorico(int $funcionarioId) : array {
            return HistoricoRota::where('funcionario_id', $funcionarioId)
                ->orderBy('created_at', 'desc')
                ->get()
                ->toArray();
        }
    }
?>