<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;

class SolicitudController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            [
                'id' => 1,
                'asunto' => 'Pastel de chocolate para cumpleaños',
                'estado' => 'Pendiente',
            ],
            [
                'id' => 2,
                'asunto' => 'Confirmación del pedido DJ-1024',
                'estado' => 'En preparación',
            ],
            [
                'id' => 3,
                'asunto' => 'Disponibilidad para pastel de bodas',
                'estado' => 'Respondida',
            ],
            [
                'id' => 4,
                'asunto' => 'Cotización para mesa de postres',
                'estado' => 'Pendiente',
            ],
            [
                'id' => 5,
                'asunto' => 'Cambio de fecha de entrega',
                'estado' => 'Resuelta',
            ],
        ]);
    }
}
