<?php

namespace Tests\Feature;

use App\Http\Controllers\LaundryController;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OutletManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_homepage_serves_server_rendered_outlet_management_section(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertSee('id="outlet"', false)
            ->assertSee('Manajemen Outlet PJ Laundry')
            ->assertSee('PJ Laundry Cabang Balen (Pusat)')
            ->assertSee('PJ Laundry Cabang Bojonegoro Kota')
            ->assertSee('PJ Laundry Cabang Kapas');
    }

    public function test_server_side_conditional_displays_correct_open_and_closed_status(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertSee('status-pill--open', false)
            ->assertSee('status-pill--closed', false)
            ->assertSee('Buka (08.00 - 20.00)')
            ->assertSee('Tutup Sementara');
    }

    public function test_server_side_stats_calculation_with_operators(): void
    {
        $controller = new LaundryController;
        $outlets = config('pj_laundry.outlets');

        $stats = $controller->calculateOutletStats($outlets);

        $this->assertSame(3, $stats['total']);
        $this->assertSame(2, $stats['active']);
        $this->assertSame(1, $stats['inactive']);
        $this->assertSame(350, $stats['total_capacity']);

        $response = $this->get('/');
        $response->assertOk()
            ->assertSee('350 kg');
    }

    public function test_outlet_status_function_returns_expected_array_shape(): void
    {
        $controller = new LaundryController;

        $activeStatus = $controller->formatOutletStatus(true);
        $this->assertSame('Buka / Beroperasi', $activeStatus['label']);
        $this->assertTrue($activeStatus['is_operational']);

        $inactiveStatus = $controller->formatOutletStatus(false);
        $this->assertSame('Tutup Sementara', $inactiveStatus['label']);
        $this->assertFalse($inactiveStatus['is_operational']);
    }
}
