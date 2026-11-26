<?php

namespace App\Http\Controllers;

use App\Models\Estante;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EstanteController extends Controller
{
    // Listar estantes
    public function index()
    {
        $estantes = Estante::all();

        return response()->json($estantes, 200);
    }

    // Cadastrar estante
    public function store(Request $request)
    {
        $dados = $request->validate([
            'codigo' => 'required|string|max:255|unique:estantes,codigo'
        ]);

        $estante = Estante::create($dados);

        return response()->json($estante, 201);
    }

    // Editar estante
    public function update(Request $request, $id)
    {
        $estante = Estante::findOrFail($id);

        if ($estante->codigo === 'ENTRADA') {
            return response()->json([
                'mensagem' => 'Não é possível editar a entrada.'
            ], 422);
        }

        $dados = $request->validate([
            'codigo' => 'required|string|max:255|unique:estantes,codigo,' . $id
        ]);

        $estante->update($dados);

        return response()->json($estante, 200);
    }

    // Excluir estante
    public function destroy($id)
    {
        $estante = Estante::findOrFail($id);

        if ($estante->codigo === 'ENTRADA') {
            return response()->json([
                'mensagem' => 'Não é possível excluir a entrada.'
            ], 422);
        }

        if ($estante->produto()->exists()) {
            return response()->json([
                'mensagem' => 'A estante possui um produto cadastrado.'
            ], 422);
        }

        $possuiArestas = DB::table('arestas')
            ->where('estante_origem_id', $id)
            ->orWhere('estante_destino_id', $id)
            ->exists();

        if ($possuiArestas) {
            return response()->json([
                'mensagem' => 'A estante possui arestas vinculadas.'
            ], 422);
        }

        $estante->delete();

        return response()->json([
            'mensagem' => 'Estante excluída com sucesso!'
        ], 200);
    }
}