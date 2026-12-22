<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class JwtAuthApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::dropIfExists('orders');
        Schema::dropIfExists('services');
        Schema::dropIfExists('users');

        Schema::create('users', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone')->nullable();
            $table->string('password');
            $table->string('role')->default('customer');
            $table->timestamps();
        });

        Schema::create('services', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('service_key')->nullable()->unique();
            $table->string('category')->default('Layanan Umum');
            $table->text('description')->nullable();
            $table->json('features')->nullable();
            $table->integer('price');
            $table->string('unit');
            $table->string('quantity_type', 20)->default('piece');
            $table->string('estimate', 50)->default('1-2 hari');
            $table->boolean('calculatable')->default(true);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('order_number')->unique();
            $table->string('outlet')->nullable();
            $table->json('items');
            $table->boolean('pickup_requested')->default(false);
            $table->integer('total_price');
            $table->string('status')->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function test_login_berhasil_membuat_dan_mengembalikan_jwt_token(): void
    {
        $user = User::create([
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'phone' => '081234567890',
            'password' => 'password123',
            'role' => 'customer',
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'budi@example.com',
            'password' => 'password123',
        ]);

        $response
            ->assertOk()
            ->assertJsonStructure([
                'token',
                'token_type',
                'expires_in',
                'user' => ['id', 'name', 'email', 'phone', 'role'],
            ])
            ->assertJson([
                'token_type' => 'Bearer',
                'user' => [
                    'id' => $user->id,
                    'email' => 'budi@example.com',
                ],
            ]);

        $this->assertNotEmpty($response->json('token'));
    }

    public function test_login_dengan_kredensial_salah_ditolak(): void
    {
        User::create([
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'password' => 'password123',
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'budi@example.com',
            'password' => 'salah-password',
        ]);

        $response
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }

    public function test_protected_api_berhasil_diakses_dengan_bearer_token_valid(): void
    {
        $user = User::create([
            'name' => 'Siti Aminah',
            'email' => 'siti@example.com',
            'password' => 'password123',
            'role' => 'customer',
        ]);

        Service::create([
            'name' => 'Cuci Lipat Reguler',
            'service_key' => 'cuci-lipat',
            'category' => 'Layanan Kiloan',
            'description' => 'Cuci bersih dan lipat rapi.',
            'price' => 7000,
            'unit' => 'kg',
            'quantity_type' => 'weight',
            'estimate' => '1-2 hari',
            'calculatable' => true,
            'is_active' => true,
        ]);

        $loginResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'siti@example.com',
            'password' => 'password123',
        ])->assertOk();

        $token = $loginResponse->json('token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJson([
                'id' => $user->id,
                'email' => 'siti@example.com',
            ]);

        $orderResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/orders', [
                'outlet' => 'PJ Laundry Cabang Balen (Pusat)',
                'items' => [
                    ['service_key' => 'cuci-lipat', 'quantity' => 3],
                ],
                'pickup_requested' => false,
                'notes' => 'Pisahkan baju putih',
            ]);

        $orderResponse
            ->assertCreated()
            ->assertJsonStructure([
                'message',
                'order' => ['id', 'order_number', 'items', 'total_price', 'status'],
            ])
            ->assertJsonPath('order.total_price', 21000)
            ->assertJsonPath('order.status', 'pending');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonCount(1, 'orders');
    }

    public function test_protected_api_ditolak_ketika_tanpa_token(): void
    {
        $this->getJson('/api/v1/auth/me')
            ->assertUnauthorized()
            ->assertJson(['message' => 'Token autentikasi diperlukan.']);

        $this->getJson('/api/v1/orders')
            ->assertUnauthorized()
            ->assertJson(['message' => 'Token autentikasi diperlukan.']);

        $this->postJson('/api/v1/orders', [])
            ->assertUnauthorized()
            ->assertJson(['message' => 'Token autentikasi diperlukan.']);
    }

    public function test_protected_api_ditolak_ketika_token_invalid(): void
    {
        $invalidToken = 'token.jwt.tidak.valid';

        $this->withHeader('Authorization', "Bearer {$invalidToken}")
            ->getJson('/api/v1/auth/me')
            ->assertUnauthorized()
            ->assertJson(['message' => 'Token tidak valid atau telah berakhir.']);

        $this->withHeader('Authorization', "Bearer {$invalidToken}")
            ->getJson('/api/v1/orders')
            ->assertUnauthorized()
            ->assertJson(['message' => 'Token tidak valid atau telah berakhir.']);
    }
}
