<?php

namespace App\Http\Controllers;

use App\Models\Aresta;
use Illuminate\Http\Request;

class ArestaController extends Controller
{
    // Listar arestas
    public function index()
    {
        $arestas = Aresta::with([
            'estanteOrigem',
            'estanteDestino'
        ])->get();

        return response()->json($arestas, 200);
    }

    // Cadastrar aresta
    public function store(Request $request)
    {
        $dados = $request->validate([
            'estante_origem_id' => 'required|exists:estantes,id',
            'estante_destino_id' => 'required|exists:estantes,id|different:estante_origem_id',
            'distancia' => 'required|numeric|gt:0'
        ]);

        if ($this->arestaExiste(
            $dados['estante_origem_id'],
            $dados['estante_destino_id']
        )) {
            return response()->json([
                'mensagem' => 'Essa aresta já existe.'
            ], 422);
        }

        $aresta = Aresta::create($dados);

        return response()->json($aresta, 201);
    }

    // Editar aresta
    public function update(Request $request, $id)
    {
        $aresta = Aresta::findOrFail($id);

        $dados = $request->validate([
            'estante_origem_id' => 'required|exists:estantes,id',
            'estante_destino_id' => 'required|exists:estantes,id|different:estante_origem_id',
            'distancia' => 'required|numeric|gt:0'
        ]);

        if ($this->arestaExiste(
            $dados['estante_origem_id'],
            $dados['estante_destino_id'],
            $id
        )) {
            return response()->json([
                'mensagem' => 'Essa aresta já existe.'
            ], 422);
        }

        $aresta->update($dados);

        return response()->json($aresta, 200);
    }

    // Excluir aresta
    public function destroy($id)
    {
        $aresta = Aresta::findOrFail($id);

        $aresta->delete();

        return response()->json([
            'mensagem' => 'Aresta excluída com sucesso!'
        ], 200);
    }

    // Verificar se a aresta já existe
    private function arestaExiste($origem, $destino, $id = null)
    {
        $consulta = Aresta::where(function ($query) use ($origem, $destino) {
            $query->where(function ($q) use ($origem, $destino) {
                $q->where('estante_origem_id', $origem)
                  ->where('estante_destino_id', $destino);
            })->orWhere(function ($q) use ($origem, $destino) {
                $q->where('estante_origem_id', $destino)
                  ->where('estante_destino_id', $origem);
            });
        });

        if ($id !== null) {
            $consulta->where('id', '!=', $id);
        }

        return $consulta->exists();
    }
}