<?php

//use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProdutoController;
use App\Http\Controllers\ArestaController;
use App\Http\Controllers\EstanteController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\RotaController;
use App\Http\Controllers\FuncionarioController;

/*
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
*/
Route::get('/produtos', [ProdutoController::class, 'index']);

Route::get('/arestas', [ArestaController::class, 'index']);

Route::get('/estantes', [EstanteController::class, 'index']);

Route::post('/login', [AuthController::class, 'login']);

Route::post('/cadastro', [AuthController::class, 'cadastro']);


Route::post('/rotas/calcular', [RotaController::class, 'calcular']);



Route::middleware('auth:sanctum')->group(function () {
    
    Route::get('/historico-rotas', [RotaController::class,'historico']);

    Route::post('/rota-coleta', [RotaController::class, 'coleta']);

    //CRUD de funcionários
    Route::get('/funcionarios', [FuncionarioController::class, 'index']);

    Route::post('/funcionarios', [FuncionarioController::class, 'store']);

    Route::put('/funcionarios/{id}', [FuncionarioController::class, 'update']);

    Route::delete('/funcionarios/{id}', [FuncionarioController::class, 'destroy']);

    //CRUD de estantes
    Route::post('/estantes', [EstanteController::class, 'store']);

    Route::put('/estantes/{id}', [EstanteController::class, 'update']);

    Route::delete('/estantes/{id}', [EstanteController::class, 'destroy']);

    //CRUD de produtos
    Route::post('/produtos', [ProdutoController::class, 'store']);

    Route::put('/produtos/{id}', [ProdutoController::class, 'update']);

    Route::delete('/produtos/{id}', [ProdutoController::class, 'destroy']);

    //CRUD de arestas
    Route::post('/arestas', [ArestaController::class, 'store']);

    Route::put('/arestas/{id}', [ArestaController::class, 'update']);

    Route::delete('/arestas/{id}', [ArestaController::class, 'destroy']);
});