<?php

namespace App\Providers;

use App\Models\AppSetting;
use App\Models\Client;
use App\Models\Combo;
use App\Models\InventoryMovement;
use App\Models\PointsCampaign;
use App\Models\Product;
use App\Models\ProductUsage;
use App\Models\ProductVariant;
use App\Models\Purchase;
use App\Models\Sale;
use App\Models\Supply;
use App\Models\User;
use App\Policies\AppSettingPolicy;
use App\Policies\ClientPolicy;
use App\Policies\ComboPolicy;
use App\Policies\InventoryMovementPolicy;
use App\Policies\PointsCampaignPolicy;
use App\Policies\ProductPolicy;
use App\Policies\ProductUsagePolicy;
use App\Policies\ProductVariantPolicy;
use App\Policies\PurchasePolicy;
use App\Policies\SalePolicy;
use App\Policies\SupplyPolicy;
use App\Policies\UserPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Schema::defaultStringLength(191);

        Gate::policy(User::class, UserPolicy::class);

        Gate::define('manage-cash-register', static fn (User $user): bool => $user->isAdministrador() || $user->isPropietario());
        Gate::define('view-cash-register', static fn (User $user): bool => $user->isAdministrador() || $user->isPropietario() || $user->isAsistente());
        Gate::policy(Client::class, ClientPolicy::class);
        Gate::policy(Product::class, ProductPolicy::class);
        Gate::policy(ProductVariant::class, ProductVariantPolicy::class);
        Gate::policy(Combo::class, ComboPolicy::class);
        Gate::policy(Supply::class, SupplyPolicy::class);
        Gate::policy(Purchase::class, PurchasePolicy::class);
        Gate::policy(InventoryMovement::class, InventoryMovementPolicy::class);
        Gate::policy(ProductUsage::class, ProductUsagePolicy::class);
        Gate::policy(Sale::class, SalePolicy::class);
        Gate::policy(AppSetting::class, AppSettingPolicy::class);
        Gate::policy(PointsCampaign::class, PointsCampaignPolicy::class);

        Gate::define('access-admin', fn (User $user): bool => $user->isAdministrador());
        Gate::define('access-propietario', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario());
        Gate::define('access-operacion', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario() || $user->isAsistente());
        Gate::define('manage-catalog', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario() || $user->isAsistente());
        Gate::define('register-pos-client', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario() || $user->isAsistente());
        Gate::define('register-sales', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario() || $user->isAsistente());
        Gate::define('confirm-sales', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario() || $user->isAsistente());
        Gate::define('discard-sales', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario() || $user->isAsistente());
        Gate::define('cancel-sales', fn (User $user): bool => $user->isAdministrador());
        Gate::define('view-global-reports', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario());
        Gate::define('manage-inventory', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario());
        Gate::define('view-inventory-costs', fn (User $user): bool => $user->isAdministrador() || $user->isPropietario());
        Gate::define('delete-records', fn (User $user): bool => $user->isAdministrador());
    }
}
