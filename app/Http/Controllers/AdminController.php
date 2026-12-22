<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    private const ORDER_STATUSES = [
        'pending' => 'Menunggu konfirmasi',
        'confirmed' => 'Dikonfirmasi',
        'processing' => 'Sedang diproses',
        'ready' => 'Siap diambil',
        'delivered' => 'Selesai',
        'cancelled' => 'Dibatalkan',
    ];

    public function loginPage(): View
    {
        return view('admin.login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials) || $request->user()?->role !== 'admin') {
            Auth::logout();

            return back()->withErrors(['email' => 'Email atau kata sandi admin tidak cocok.'])
                ->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->intended(route('admin.orders.index'));
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }

    public function orders(Request $request): View
    {
        $rawStatus = (string) $request->query('filter', '');
        $selectedStatus = array_key_exists($rawStatus, self::ORDER_STATUSES) ? $rawStatus : '';
        $search = trim((string) $request->query('q', ''));

        $statusCounts = Order::query()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->all();

        $totalOrders = array_sum($statusCounts);
        $pickupCount = Order::query()
            ->where('pickup_requested', true)
            ->whereIn('status', ['pending', 'confirmed', 'processing', 'ready'])
            ->count();

        $orders = Order::query()
            ->with('user:id,name,email,phone')
            ->when($selectedStatus !== '', fn ($query) => $query->where('status', $selectedStatus))
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('order_number', 'like', "%{$search}%")
                        ->orWhereHas('user', fn ($userQuery) => $userQuery
                            ->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%"));
                });
            })
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return view('admin.orders', [
            'orders' => $orders,
            'statuses' => self::ORDER_STATUSES,
            'statusCounts' => $statusCounts,
            'totalOrders' => $totalOrders,
            'pickupCount' => $pickupCount,
            'selectedStatus' => $selectedStatus,
            'search' => $search,
        ]);
    }

    public function updateOrder(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(array_keys(self::ORDER_STATUSES))],
        ]);

        $order->update($data);

        return redirect()->route('admin.orders.index', array_filter($request->only(['filter', 'q', 'page'])))
            ->with('status', "Status pesanan {$order->order_number} diperbarui menjadi ".self::ORDER_STATUSES[$data['status']].'.');
    }
}
