<?php

it('returns api info on root', function () {
    $response = $this->get('/');

    $response->assertOk()->assertJsonPath('status', 'ok');
});
