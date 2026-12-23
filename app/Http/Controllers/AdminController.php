<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Service;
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
        $workspace = $request->query('workspace') === 'cashier' ? 'cashier' : 'admin';
        $outlets = config('pj_laundry.outlets', []);
        $outletNames = array_column($outlets, 'name');
        $outlet = $request->query('outlet', '');
        $availableOutletNames = $workspace === 'cashier'
            ? array_column(array_filter($outlets, fn (array $item): bool => $item['is_active']), 'name')
            : $outletNames;
        $outlet = is_string($outlet) && in_array($outlet, $availableOutletNames, true) ? $outlet : '';
        if ($workspace === 'cashier' && $outlet === '') {
            $outlet = collect($outlets)->firstWhere('is_active', true)['name'] ?? '';
        }
        $paymentFilter = $request->query('payment', '');
        $paymentFilter = in_array($paymentFilter, ['paid', 'unpaid'], true) ? $paymentFilter : '';
        $tabs = $workspace === 'cashier' ? ['dashboard', 'orders', 'reports'] : ['dashboard', 'orders', 'services', 'outlets', 'staff', 'reports'];
        $tab = $request->query('tab', 'dashboard');
        $tab = in_array($tab, $tabs, true) ? $tab : 'dashboard';

        $scope = Order::query()->when($outlet !== '', fn ($query) => $query->where('outlet', $outlet));
        $statusCounts = (clone $scope)
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->all();

        $totalOrders = array_sum($statusCounts);
        $pickupCount = Order::query()
            ->where('pickup_requested', true)
            ->whereIn('status', ['pending', 'confirmed', 'processing', 'ready'])
            ->count();

        $unpaidCount = (clone $scope)->whereDoesntHave('payment')->where('status', '!=', 'cancelled')->count();
        $orders = (clone $scope)
            ->with(['user:id,name,email,phone', 'payment'])
            ->when($selectedStatus !== '', fn ($query) => $query->where('status', $selectedStatus))
            ->when($paymentFilter === 'paid', fn ($query) => $query->whereHas('payment'))
            ->when($paymentFilter === 'unpaid', fn ($query) => $query->whereDoesntHave('payment'))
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

        if ($request->query('classic') === '1') {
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

        return view('admin.workspace', [
            'workspaceData' => [
                'workspace' => $workspace,
                'tab' => $tab,
                'outlet' => $outlet,
                'outlets' => array_values($outlets),
                'logoUrl' => config('pj_laundry.logo_url'),
                'paymentFilter' => $paymentFilter,
                'filter' => $selectedStatus,
                'search' => $search,
                'statuses' => self::ORDER_STATUSES,
                'statusCounts' => $statusCounts,
                'totalOrders' => $totalOrders,
                'unpaidCount' => $unpaidCount,
                'userName' => $request->user()->name,
                'orders' => $orders->getCollection()->map(fn (Order $order): array => [
                    'id' => $order->id,
                    'number' => $order->order_number,
                    'customer' => $order->user?->name,
                    'email' => $order->user?->email,
                    'phone' => $order->user?->phone,
                    'outlet' => $order->outlet,
                    'items' => $order->items,
                    'notes' => $order->notes,
                    'pickup' => $order->pickup_requested,
                    'total' => $order->total_price,
                    'status' => $order->status,
                    'createdAt' => $order->created_at?->toIso8601String(),
                    'paid' => $order->payment !== null,
                    'statusUrl' => route('admin.orders.update', $order),
                    'paymentUrl' => route('admin.payments.store', $order),
                    'receiptUrl' => route('admin.payments.receipt', $order),
                ])->values()->all(),
                'pagination' => ['previous' => $orders->previousPageUrl(), 'next' => $orders->nextPageUrl(), 'page' => $orders->currentPage(), 'lastPage' => $orders->lastPage()],
                'services' => $tab === 'services' ? Service::query()->orderBy('name')->get()->map(fn (Service $service): array => [
                    'id' => $service->id, 'name' => $service->name, 'category' => $service->category,
                    'description' => $service->description, 'price' => $service->price, 'unit' => $service->unit,
                    'quantity_type' => $service->quantity_type, 'estimate' => $service->estimate,
                    'calculatable' => $service->calculatable, 'is_active' => $service->is_active,
                    'updateUrl' => route('services.update', $service), 'deleteUrl' => route('services.destroy', $service),
                ])->all() : [],
                'urls' => ['workspace' => route('admin.orders.index'), 'summary' => route('admin.payments.summary'), 'serviceStore' => route('services.store'), 'logout' => route('admin.logout'), 'home' => route('home')],
            ],
        ]);
    }

    public function updateOrder(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(array_keys(self::ORDER_STATUSES))],
        ]);

        $order->changeStatus($data['status']);

        return redirect()->route('admin.orders.index', array_filter($request->only(['workspace', 'tab', 'outlet', 'payment', 'filter', 'q', 'page'])))
            ->with('status', "Status pesanan {$order->order_number} diperbarui menjadi ".self::ORDER_STATUSES[$data['status']].'.');
    }
}
