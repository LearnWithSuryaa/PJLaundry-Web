<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
