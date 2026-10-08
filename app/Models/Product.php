<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $primaryKey = 'product_id';

    public $incrementing = true;

    protected $keyType = 'int';

    public $timestamps = false;

    protected $fillable = [
        'product_code',
        'product_name',
        'member_id',
        'era_id',
        'category_id',
        'supplier_id',
        'type',
        'origin_country',
        'condition_grade',
        'price',
        'stock',
        'description',
        'image_url',
        'is_active',
    ];
}