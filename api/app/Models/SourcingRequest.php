<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SourcingRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'customer_name',
        'phone',
        'item_name',
        'quantity',
        'unit',
        'notes',
        'image_id',
        'status',
        'order_id',
    ];

    public function image()
    {
        return $this->belongsTo(Media::class, 'image_id');
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
