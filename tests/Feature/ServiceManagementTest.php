<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ServiceManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_active_services_are_rendered_from_database_on_homepage(): void
    {
        Service::create([
            'name' => 'Layanan Database',
            'category' => 'Layanan Kiloan',
            'description' => 'Data ini berasal dari database.',
            'price' => 9000,
            'unit' => 'kg',
            'quantity_type' => 'weight',
            'estimate' => '1 hari',
            'calculatable' => true,
            'is_active' => true,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertSee('Layanan Database')
            ->assertSee('Data ini berasal dari database.');
    }

    public function test_inactive_services_are_not_rendered_on_homepage(): void
    {
        Service::create([
            'name' => 'Layanan Nonaktif',
            'category' => 'Layanan Kiloan',
            'description' => 'Tidak boleh muncul.',
            'price' => 9000,
            'unit' => 'kg',
            'quantity_type' => 'weight',
            'estimate' => '1 hari',
            'calculatable' => true,
            'is_active' => false,
        ]);

        $this->get('/')->assertOk()->assertDontSee('Layanan Nonaktif');
    }

    public function test_kiloan_is_the_first_service_category(): void
    {
        Service::create([
            'service_key' => 'shoes',
            'name' => 'Sepatu',
            'category' => 'Karpet & Sepatu',
            'description' => 'Layanan sepatu.',
            'price' => 20000,
            'unit' => 'pasang',
            'quantity_type' => 'pair',
            'estimate' => '1-2 hari',
            'calculatable' => true,
            'is_active' => true,
        ]);
        Service::create([
            'service_key' => 'kiloan',
            'name' => 'Cuci Kiloan',
            'category' => 'Layanan Kiloan',
            'description' => 'Layanan utama.',
            'price' => 6000,
            'unit' => 'kg',
            'quantity_type' => 'weight',
            'estimate' => '1-2 hari',
            'calculatable' => true,
            'is_active' => true,
        ]);

        $content = $this->get('/')->assertOk()->getContent();

        $this->assertLessThan(
            strpos($content, 'Cuci Kiloan'),
            strpos($content, 'Sepatu'),
        );
    }

    public function test_service_can_be_created_updated_and_deleted(): void
    {
        $this->signInAsServiceManager();

        $payload = [
            'name' => 'Cuci Hemat',
            'category' => 'Layanan Kiloan',
            'description' => 'Layanan hemat untuk pakaian sehari-hari.',
            'price' => 5000,
            'unit' => 'kg',
            'quantity_type' => 'weight',
            'estimate' => '1-2 hari',
            'calculatable' => '1',
            'is_active' => '1',
        ];

        $this->post(route('services.store'), $payload)->assertRedirect();
        $service = Service::firstOrFail();

        $this->put(route('services.update', $service), [
            ...$payload,
            'name' => 'Cuci Hemat Updated',
        ])->assertRedirect(route('services.show', $service));

        $this->assertDatabaseHas('services', ['name' => 'Cuci Hemat Updated']);

        $this->delete(route('services.destroy', $service))
            ->assertRedirect(route('services.index'));

        $this->assertDatabaseMissing('services', ['id' => $service->id]);
    }

    public function test_service_creation_requires_valid_data(): void
    {
        $this->signInAsServiceManager();

        $this->from(route('services.create'))
            ->post(route('services.store'), [])
            ->assertRedirect(route('services.create'))
            ->assertSessionHasErrors(['name', 'category', 'description', 'price', 'unit', 'quantity_type', 'estimate']);
    }

    private function signInAsServiceManager(): void
    {
        $this->actingAs(User::create([
            'name' => 'Pengelola Layanan',
            'email' => 'pengelola@example.test',
            'password' => 'test-password',
            'role' => 'admin',
        ]));
    }
}
