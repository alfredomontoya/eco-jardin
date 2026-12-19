<?php

namespace App\Http\Controllers;

use App\ViewModels\DashboardViewModel;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly DashboardViewModel $viewModel) {}

    public function index(): Response
    {
        Gate::authorize('access-operacion');

        return Inertia::render('Dashboard', $this->viewModel->toArray());
    }
}
