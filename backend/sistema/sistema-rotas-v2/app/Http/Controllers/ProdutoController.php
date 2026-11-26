<?php

namespace App\Http\Controllers;

use App\Models\Produto;
use App\Models\Estante;
use Illuminate\Http\Request;

class ProdutoController extends Controller
{
    // Listar produtos
    public function index()
    {
        $produtos = Produto::with('estante')->get();

        return response()->json($produtos, 200);
    }

    // Cadastrar produto
    public function store(Request $request)
    {
        $dados = $request->validate([
            'nome' => 'required|string|max:255',
            'quantidade' => 'required|integer|min:0',
            'estante_id' => 'required|exists:estantes,id|unique:produtos,estante_id'
        ]);

        $estante = Estante::findOrFail($dados['estante_id']);

        if ($estante->codigo === 'ENTRADA') {
            return response()->json([
                'mensagem' => 'Não é possível cadastrar produtos na entrada.'
            ], 422);
        }

        $produto = Produto::create($dados);

        return response()->json($produto, 201);
    }

    // Editar produto
    public function update(Request $request, $id)
    {
        $produto = Produto::findOrFail($id);

        $dados = $request->validate([
            'nome' => 'required|string|max:255',
            'quantidade' => 'required|integer|min:0',
            'estante_id' => 'required|exists:estantes,id|unique:produtos,estante_id,' . $id
        ]);

        $estante = Estante::findOrFail($dados['estante_id']);

        if ($estante->codigo === 'ENTRADA') {
            return response()->json([
                'mensagem' => 'Não é possível cadastrar produtos na entrada.'
            ], 422);
        }

        $produto->update($dados);

        return response()->json($produto, 200);
    }

    // Excluir produto
    public function destroy($id)
    {
        $produto = Produto::findOrFail($id);

        $produto->delete();

        return response()->json([
            'mensagem' => 'Produto excluído com sucesso!'
        ], 200);
    }
}