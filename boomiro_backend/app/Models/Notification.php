<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\EloquentSortable\Sortable;
use Spatie\EloquentSortable\SortableTrait;

class Notification extends Model implements Sortable
{
    use SortableTrait;

    protected $table = 'notification';

    public $fillable = [
        'title',
        'message',
        'order',
        'is_active',
        'source',
        'province_id',
        'milestone_key',
    ];
    public $sortable = [
        'order_column_name' => 'order',
        'sort_when_creating' => true,
    ];
}
