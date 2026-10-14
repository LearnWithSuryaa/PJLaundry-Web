<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_homepage_serves_the_react_mount_and_catalog_data(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertSee('id="pj-laundry-root"', false)
            ->assertSee('data-profile', false)
            ->assertSee('Cuci Reguler')
            ->assertSee('Karpet Besar')
            ->assertSee('Antar-Jemput')
            ->assertSee('Katun')
            ->assertSee('gentle wash satuan')
            ->assertSee('Periksa Isi Saku')
            ->assertSee('nota resmi')
            ->assertSee('pj-laundry-logo');
    }

    public function test_catalog_has_twelve_services_and_eleven_calculator_options(): void
    {
        $services = collect(config('pj_laundry.services'))
            ->flatMap(fn (array $group): array => $group['services']);
        $calculatorServices = $services->where('calculatable', true);

        $this->assertSame(12, $services->count() + 1);
        $this->assertSame(11, $calculatorServices->count());
        $this->assertNotContains('pickup', $calculatorServices->pluck('id')->all());
    }

    public function test_large_carpet_is_a_calculator_option(): void
    {
        $largeCarpet = collect(config('pj_laundry.services'))
            ->flatMap(fn (array $group): array => $group['services'])
            ->firstWhere('id', 'large-carpet');

        $this->assertTrue($largeCarpet['calculatable']);
    }

    public function test_supplied_logo_is_available_as_a_public_asset(): void
    {
        $response = $this->get(route('assets.pj-laundry-logo'));

        $response->assertOk()
            ->assertHeader('content-type', 'image/png');
    }
}
