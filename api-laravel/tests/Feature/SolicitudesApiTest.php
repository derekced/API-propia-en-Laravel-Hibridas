<?php

namespace Tests\Feature;

use Tests\TestCase;

class SolicitudesApiTest extends TestCase
{
    public function test_it_returns_five_solicitudes_with_the_required_fields(): void
    {
        $response = $this->getJson('/api/solicitudes');

        $response
            ->assertOk()
            ->assertJsonCount(5)
            ->assertJsonStructure([
                ['id', 'asunto', 'estado'],
            ]);
    }
}
