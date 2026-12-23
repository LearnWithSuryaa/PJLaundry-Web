<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    public function store(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'method' => ['required', 'string', Rule::in(Payment::METHODS)],
            'amount_received' => ['required_if:method,cash', 'nullable', 'integer', 'min:0'],
        ]);

        $payment = DB::transaction(function () use ($request, $order, $data): Payment {
            $lockedOrder = Order::query()->lockForUpdate()->findOrFail($order->id);

            if ($lockedOrder->status === 'cancelled') {
                throw ValidationException::withMessages(['order' => 'Pesanan yang dibatalkan tidak dapat dibayar.']);
            }

            if ($lockedOrder->payment()->exists()) {
                throw ValidationException::withMessages(['order' => 'Pesanan ini sudah dibayar.']);
            }

            $amount = $lockedOrder->total_price;
            $received = isset($data['amount_received']) ? (int) $data['amount_received'] : $amount;

            if ($data['method'] === 'cash' && $received < $amount) {
                throw ValidationException::withMessages(['amount_received' => 'Uang diterima kurang dari total pembayaran.']);
            }

            if ($data['method'] !== 'cash' && $received !== $amount) {
                throw ValidationException::withMessages(['amount_received' => 'Nominal pembayaran non tunai harus sama dengan total.']);
            }

            return $lockedOrder->payment()->create([
                'recorded_by' => $request->user()?->getKey(),
                'method' => $data['method'],
                'amount' => $amount,
                'amount_received' => $received,
                'change_amount' => $received - $amount,
                'paid_at' => now(),
            ]);
        });

        return response()->json([
            'message' => 'Pembayaran berhasil dicatat.',
            'receipt' => $this->receiptData($order, $payment),
        ], 201);
    }

    public function receipt(Request $request, Order $order): JsonResponse|Response
    {
        $data = $request->validate(['format' => ['nullable', Rule::in(['json', 'text'])]]);
        $payment = $order->payment()->firstOrFail();
        $receipt = $this->receiptData($order, $payment);

        if (($data['format'] ?? 'json') === 'text') {
            $lines = [
                $receipt['business_name'],
                'Nota '.$receipt['receipt_number'],
                'Pesanan '.$receipt['order_number'],
                'Outlet: '.$receipt['outlet'],
                'Waktu: '.$receipt['paid_at'],
                '',
            ];

            foreach ($receipt['items'] as $item) {
                $lines[] = $item['name'].' · '.$item['quantity'].' '.$item['unit'].' — '.$this->rupiah($item['subtotal']);
            }

            if ($receipt['additional_amount'] > 0) {
                $lines[] = 'Biaya tambahan — '.$this->rupiah($receipt['additional_amount']);
            }

            $lines[] = '';
            $lines[] = 'Total: '.$this->rupiah($receipt['amount']);
            $lines[] = 'Metode: '.strtoupper($receipt['method']);
            $lines[] = 'Diterima: '.$this->rupiah($receipt['amount_received']);
            $lines[] = 'Kembalian: '.$this->rupiah($receipt['change_amount']);

            return response(implode("\n", $lines)."\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
        }

        return response()->json(['receipt' => $receipt]);
    }

    public function summary(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d'],
            'outlet' => ['nullable', 'string', 'max:255'],
        ]);

        $timezone = config('pj_laundry.timezone', 'Asia/Jakarta');
        $date = $data['date'] ?? now($timezone)->toDateString();
        $localStart = CarbonImmutable::parse($date, $timezone)->startOfDay();
        $start = $localStart->setTimezone(config('app.timezone'));
        $end = $localStart->addDay()->setTimezone(config('app.timezone'));

        $rows = Payment::query()
            ->where('paid_at', '>=', $start)
            ->where('paid_at', '<', $end)
            ->when(! empty($data['outlet']), fn ($query) => $query->whereHas('order', fn ($order) => $order->where('outlet', $data['outlet'])))
            ->selectRaw('method, COUNT(*) as transaction_count, SUM(amount) as total')
            ->groupBy('method')
            ->get()
            ->keyBy('method');

        $methods = [];
        $count = 0;
        $total = 0;

        foreach (Payment::METHODS as $method) {
            $methodCount = (int) ($rows->get($method)?->transaction_count ?? 0);
            $methodTotal = (int) ($rows->get($method)?->total ?? 0);
            $methods[$method] = ['transaction_count' => $methodCount, 'total' => $methodTotal];
            $count += $methodCount;
            $total += $methodTotal;
        }

        return response()->json([
            'date' => $date,
            'timezone' => $timezone,
            'outlet' => $data['outlet'] ?? null,
            'transaction_count' => $count,
            'total' => $total,
            'methods' => $methods,
        ]);
    }

    /** @return array<string, mixed> */
    private function receiptData(Order $order, Payment $payment): array
    {
        return [
            'receipt_number' => 'PJL-PAY-'.$payment->id,
            'business_name' => config('pj_laundry.name'),
            'order_number' => $order->order_number,
            'outlet' => $order->outlet,
            'items' => $order->items,
            'pickup_requested' => $order->pickup_requested,
            'additional_amount' => max(0, $payment->amount - array_sum(array_column($order->items, 'subtotal'))),
            'method' => $payment->method,
            'amount' => $payment->amount,
            'amount_received' => $payment->amount_received,
            'change_amount' => $payment->change_amount,
            'paid_at' => $payment->paid_at->setTimezone(config('pj_laundry.timezone', 'Asia/Jakarta'))->toIso8601String(),
        ];
    }

    private function rupiah(int $amount): string
    {
        return 'Rp '.number_format($amount, 0, ',', '.');
    }
}
