<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'order_number',
        'outlet',
        'items',
        'pickup_requested',
        'total_price',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'items' => 'array',
            'pickup_requested' => 'boolean',
            'total_price' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    public function changeStatus(string $status): void
    {
        DB::transaction(function () use ($status): void {
            $order = self::query()->lockForUpdate()->findOrFail($this->id);

            if ($status === 'cancelled' && $order->payment()->exists()) {
                throw ValidationException::withMessages([
                    'status' => 'Pesanan yang sudah dibayar tidak dapat dibatalkan sebelum pengembalian dana dicatat.',
                ]);
            }

            $order->update(['status' => $status]);
            $this->status = $status;
        });
    }

    /**
     * Generate nomor pesanan unik.
     */
    public static function generateOrderNumber(): string
    {
        $date = now()->format('Ymd');
        $sequence = str_pad((string) (static::whereDate('created_at', today())->count() + 1), 4, '0', STR_PAD_LEFT);

        return "PJL-{$date}-{$sequence}";
    }
}
