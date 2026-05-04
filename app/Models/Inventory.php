<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Inventory extends Model
{
    use HasFactory;

    protected $table = 'inventory';

    protected $fillable = ['product_id', 'warehouse_id', 'current_quantity', 'reorder_level'];

    protected $appends = ['is_low_stock'];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    public function warehouse()
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function getIsLowStockAttribute()
    {
        return $this->current_quantity <= $this->reorder_level;
    }
}
