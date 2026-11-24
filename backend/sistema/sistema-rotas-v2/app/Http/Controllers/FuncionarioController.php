<?php

namespace App\Http\Controllers;

use App\Models\Funcionario;
use Illuminate\Http\Request;

class FuncionarioController extends Controller
{
    // Listar funcionários
    public function index()
    {
        return response()->json(Funcionario::all(), 200);
    }

    // Cadastrar funcionário
    public function store(Request $request)
    {
        $dados = $request->validate([
            'email' => 'required|email|unique:funcionarios,email',
            'password' => 'required|string|min:6'
        ]);

        $funcionario = Funcionario::create($dados);

        return response()->json($funcionario, 201);
    }

    // Editar funcionário
    public function update(Request $request, $id)
    {
        $funcionario = Funcionario::findOrFail($id);

        $dados = $request->validate([
            'email' => 'required|email|unique:funcionarios,email,' . $id,
            'password' => 'sometimes|required|string|min:6'
        ]);

        $funcionario->update($dados);

        return response()->json($funcionario, 200);
    }

    // Excluir funcionário
    public function destroy($id)
    {
        $funcionario = Funcionario::findOrFail($id);

        $funcionario->delete();

        return response()->json([
            'mensagem' => 'Funcionário excluído com sucesso!'
        ], 200);
    }
}