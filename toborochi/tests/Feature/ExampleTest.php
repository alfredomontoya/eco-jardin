<?php

it('shows an informative api endpoints page on root', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertSee('Toborochi')
        ->assertSee('API')
        ->assertSee('/api/v1')
        ->assertSee('/api/v1/sales');
});
