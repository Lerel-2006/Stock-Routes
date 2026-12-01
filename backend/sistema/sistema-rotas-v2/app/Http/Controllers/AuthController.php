<?php

namespace App\Http\Controllers;

use App\Models\Funcionario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $dados = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $funcionario = Funcionario::where('email', $dados['email'])->first();

        if (
            !$funcionario ||
            !Hash::check($dados['password'], $funcionario->password)
        ) {
            return response()->json([
                'mensagem' => 'E-mail ou senha inválidos.'
            ], 401);
        }

        $token = $funcionario->createToken('token-funcionario')->plainTextToken;

        return response()->json([
            'mensagem' => 'Login realizado com sucesso!',
            'token' => $token,
            'funcionario' => [
                'id' => $funcionario->id,
                'email' => $funcionario->email
            ]
        ], 200);
    }

    // Cadastro de novo funcionário
    public function cadastro(Request $request)
    {
        $dados = $request->validate([
            'email' => 'required|email|unique:funcionarios,email',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $funcionario = Funcionario::create([
            'email' => $dados['email'],
            'password' => $dados['password'],
        ]);

        return response()->json([
            'mensagem' => 'Cadastro realizado com sucesso!',
            'funcionario' => [
                'id' => $funcionario->id,
                'email' => $funcionario->email
            ]
        ], 201);
    }
}
