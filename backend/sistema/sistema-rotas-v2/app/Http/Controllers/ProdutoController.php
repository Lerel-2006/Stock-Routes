<?php

namespace App\Http\Controllers;

use App\Models\Produto;
use App\Models\Estante;
use App\Models\Aresta;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProdutoController extends Controller
{
    // Listar produtos
    public function index()
    {
        return Produto::with('estante')->get();
    }

    // Cadastrar produto
    public function store(Request $request)
    {
        $request->validate([
            'nome' => 'required|string|max:255',
            'quantidade' => 'required|integer|min:1',
            'codigo_estante' => 'required|string|max:10',
        ]);

        $codigo = strtoupper(trim($request->codigo_estante));

        // Não permite cadastrar produto na ENTRADA
        if ($codigo === 'ENTRADA') {
            return response()->json([
                'message' => 'Não é permitido cadastrar produtos na estante ENTRADA.'
            ], 422);
        }

        return DB::transaction(function () use ($request, $codigo) {

            // Cria a estante caso ela não exista
            $estante = Estante::firstOrCreate([
                'codigo' => $codigo
            ]);

            // Verifica se a estante já possui produto
            $produtoExistente = Produto::where(
                'estante_id',
                $estante->id
            )->exists();

            if ($produtoExistente) {
                return response()->json([
                    'message' => 'Esta estante já possui um produto cadastrado.'
                ], 422);
            }

            // Cadastra o produto
            $produto = Produto::create([
                'nome' => $request->nome,
                'quantidade' => $request->quantidade,
                'estante_id' => $estante->id,
            ]);

            // Descobre o número da estante
            $numero = (int) substr($codigo, 1);

            // Descobre a coluna da estante (mapa com 5 colunas)
            $coluna = (($numero - 1) % 5) + 1;

            // Define as estantes vizinhas
            $vizinhas = [];

            // Estante acima
            if ($numero > 5) {
                $vizinhas[] = $numero - 5;
            }

            // Estante abaixo
            $vizinhas[] = $numero + 5;

            // Estante à esquerda
            if ($coluna > 1) {
                $vizinhas[] = $numero - 1;
            }

            // Estante à direita
            if ($coluna < 5) {
                $vizinhas[] = $numero + 1;
            }

            // Cria as conexões com as estantes vizinhas
            foreach ($vizinhas as $numeroVizinho) {

                $codigoVizinho = 'E' . str_pad(
                    $numeroVizinho,
                    2,
                    '0',
                    STR_PAD_LEFT
                );

                // Busca a estante vizinha
                $vizinha = Estante::where(
                    'codigo',
                    $codigoVizinho
                )->first();

                // Se a vizinha não existir, pula
                if (!$vizinha) {
                    continue;
                }

                // Verifica se a conexão já existe
                $arestaExiste = Aresta::where(function ($query) use ($estante, $vizinha) {
                    $query->where('estante_origem_id', $estante->id)
                        ->where('estante_destino_id', $vizinha->id);
                })->orWhere(function ($query) use ($estante, $vizinha) {
                    $query->where('estante_origem_id', $vizinha->id)
                        ->where('estante_destino_id', $estante->id);
                })->exists();

                // Distância horizontal = 4
                // Distância vertical = 3
                $distancia = abs($numero - $numeroVizinho) === 1 ? 4 : 3;

                // Cria a conexão caso ela ainda não exista
                if (!$arestaExiste) {
                    Aresta::create([
                        'estante_origem_id' => $estante->id,
                        'estante_destino_id' => $vizinha->id,
                        'distancia' => $distancia,
                    ]);
                }
            }

            return response()->json([
                'message' => 'Produto cadastrado com sucesso!',
                'produto' => $produto->load('estante')
            ], 201);
        });
    }

    // Atualizar produto
    public function update(Request $request, $id)
    {
        $produto = Produto::findOrFail($id);

        $request->validate([
            'nome' => 'required|string|max:255',
            'quantidade' => 'required|integer|min:1',
            'codigo_estante' => 'required|string|max:10',
        ]);

        $codigo = strtoupper(trim($request->codigo_estante));

        // Não permite utilizar a estante ENTRADA
        if ($codigo === 'ENTRADA') {
            return response()->json([
                'message' => 'Não é permitido cadastrar produtos na estante ENTRADA.'
            ], 422);
        }

        return DB::transaction(function () use ($request, $produto, $codigo) {

            // Cria a estante caso ela não exista
            $estante = Estante::firstOrCreate([
                'codigo' => $codigo
            ]);

            // Verifica se a estante já possui outro produto
            $produtoExistente = Produto::where(
                'estante_id',
                $estante->id
            )->where('id', '!=', $produto->id)->exists();

            if ($produtoExistente) {
                return response()->json([
                    'message' => 'Esta estante já possui outro produto cadastrado.'
                ], 422);
            }

            // Atualiza o produto
            $produto->update([
                'nome' => $request->nome,
                'quantidade' => $request->quantidade,
                'estante_id' => $estante->id,
            ]);

            // Descobre o número da estante
            $numero = (int) substr($codigo, 1);

            // Descobre a coluna da estante (mapa com 5 colunas)
            $coluna = (($numero - 1) % 5) + 1;

            // Define as estantes vizinhas
            $vizinhas = [];

            // Estante acima
            if ($numero > 5) {
                $vizinhas[] = $numero - 5;
            }

            // Estante abaixo
            $vizinhas[] = $numero + 5;

            // Estante à esquerda
            if ($coluna > 1) {
                $vizinhas[] = $numero - 1;
            }

            // Estante à direita
            if ($coluna < 5) {
                $vizinhas[] = $numero + 1;
            }

            // Cria conexões com estantes vizinhas
            foreach ($vizinhas as $numeroVizinho) {

                $codigoVizinho = 'E' . str_pad(
                    $numeroVizinho,
                    2,
                    '0',
                    STR_PAD_LEFT
                );

                // Busca a estante vizinha
                $vizinha = Estante::where(
                    'codigo',
                    $codigoVizinho
                )->first();

                // Se a vizinha não existir, pula
                if (!$vizinha) {
                    continue;
                }

                // Verifica se a conexão já existe
                $arestaExiste = Aresta::where(function ($query) use ($estante, $vizinha) {
                    $query->where('estante_origem_id', $estante->id)
                        ->where('estante_destino_id', $vizinha->id);
                })->orWhere(function ($query) use ($estante, $vizinha) {
                    $query->where('estante_origem_id', $vizinha->id)
                        ->where('estante_destino_id', $estante->id);
                })->exists();

                // Distância horizontal = 4
                // Distância vertical = 3
                $distancia = abs($numero - $numeroVizinho) === 1 ? 4 : 3;

                // Cria a conexão caso ela ainda não exista
                if (!$arestaExiste) {
                    Aresta::create([
                        'estante_origem_id' => $estante->id,
                        'estante_destino_id' => $vizinha->id,
                        'distancia' => $distancia,
                    ]);
                }
            }

            return response()->json([
                'message' => 'Produto atualizado com sucesso!',
                'produto' => $produto->load('estante')
            ]);
        });
    }

    // Excluir produto
    public function destroy($id)
    {
        $produto = Produto::findOrFail($id);

        $produto->delete();

        return response()->json([
            'message' => 'Produto excluído com sucesso!'
        ]);
    }
}
