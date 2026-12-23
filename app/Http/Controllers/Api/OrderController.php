<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Tymon\JWTAuth\Facades\JWTAuth;

class OrderController extends Controller
{
    /**
     * Daftar pesanan milik pengguna yang login.
     */
    public function index(): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        $orders = $user->orders()
            ->latest()
            ->get()
            ->map(fn (Order $order): array => $this->formatOrder($order));

        return response()->json(['orders' => $orders]);
    }

    /**
     * Buat pesanan baru.
     */
    public function store(Request $request): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        $data = $request->validate([
            'outlet' => ['required', 'string', Rule::in($this->activeOutletNames())],
            'items' => ['required', 'array', 'min:1'],
            'items.*.service_key' => ['required', 'string', 'exists:services,service_key'],
            'items.*.quantity' => ['required', 'numeric', 'min:0.1'],
            'pickup_requested' => ['boolean'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $serviceKeys = collect($data['items'])->pluck('service_key')->unique()->values()->all();

        $services = Service::query()
            ->whereIn('service_key', $serviceKeys)
            ->where('is_active', true)
            ->get()
            ->keyBy('service_key');

        $orderItems = [];
        $totalPrice = 0;

        foreach ($data['items'] as $item) {
            $service = $services->get($item['service_key']);

            if (! $service) {
                return response()->json([
                    'message' => "Layanan '{$item['service_key']}' tidak aktif atau tidak ditemukan.",
                ], 422);
            }

            $quantity = (float) $item['quantity'];
            $subtotal = (int) round($service->price * $quantity);
            $totalPrice += $subtotal;

            $orderItems[] = [
                'service_key' => $service->service_key,
                'name' => $service->name,
                'category' => $service->category,
                'unit' => $service->unit,
                'quantity' => $quantity,
                'price_per_unit' => $service->price,
                'subtotal' => $subtotal,
            ];
        }

        if (($data['pickup_requested'] ?? false)) {
            $pickupService = Service::query()
                ->where('service_key', 'pickup')
                ->where('is_active', true)
                ->first();

            if ($pickupService) {
                $totalPrice += $pickupService->price;
            }
        }

        $order = Order::create([
            'user_id' => $user->id,
            'order_number' => Order::generateOrderNumber(),
            'outlet' => $data['outlet'] ?? null,
            'items' => $orderItems,
            'pickup_requested' => $data['pickup_requested'] ?? false,
            'total_price' => $totalPrice,
            'status' => 'pending',
            'notes' => $data['notes'] ?? null,
        ]);

        return response()->json([
            'message' => 'Pesanan berhasil dibuat.',
            'order' => $this->formatOrder($order),
        ], 201);
    }

    /**
     * Detail satu pesanan.
     */
    public function show(Order $order): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        if ($order->user_id !== $user->id) {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        return response()->json($this->formatOrder($order));
    }

    /**
     * Perbarui data/status pesanan (disiapkan untuk role admin).
     */
    public function update(Request $request, Order $order): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        $data = $request->validate([
            'status' => ['sometimes', 'required', 'string', 'in:pending,confirmed,processing,ready,delivered,cancelled'],
        ]);

        if (isset($data['status'])) {
            $order->changeStatus($data['status']);
        }

        return response()->json([
            'message' => 'Pesanan berhasil diperbarui.',
            'order' => $this->formatOrder($order),
        ]);
    }

    /** @return array<int, string> */
    private function activeOutletNames(): array
    {
        return collect(config('pj_laundry.outlets', []))
            ->filter(fn (array $outlet): bool => ($outlet['is_active'] ?? false) === true)
            ->pluck('name')
            ->values()
            ->all();
    }

    /**
     * Hapus pesanan (disiapkan untuk role admin).
     */
    public function destroy(Order $order): JsonResponse
    {
        $user = JWTAuth::parseToken()->authenticate();

        if ($user->role !== 'admin') {
            return response()->json(['message' => 'Tidak diizinkan.'], 403);
        }

        $order->delete();

        return response()->json([
            'message' => 'Pesanan berhasil dihapus.',
        ]);
    }

    /**
     * Format data pesanan untuk response JSON.
     *
     * @return array<string, mixed>
     */
    private function formatOrder(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'outlet' => $order->outlet,
            'items' => $order->items,
            'pickup_requested' => $order->pickup_requested,
            'total_price' => $order->total_price,
            'status' => $order->status,
            'notes' => $order->notes,
            'created_at' => $order->created_at?->toIso8601String(),
        ];
    }
}
