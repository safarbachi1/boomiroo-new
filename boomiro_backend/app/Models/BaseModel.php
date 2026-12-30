<?php

namespace App\Models;

use App\Observers\ModelObserver;
use App\Traits\ActivityLogTrait;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model as LaravelModel;
use Illuminate\Support\Facades\Schema;
use App\Traits\HasAccessControlTrait;

class BaseModel extends LaravelModel
{
    use ActivityLogTrait;

    protected $fillable = ['created_by', 'updated_by', 'deleted_by'];

    public const YES_NO_OPTIONS = [
		1 => 'بله',
		2 => 'خیر'
	];

    public const YES_NO_NO_NEED_OPTIONS = [
		1 => 'بله',
		2 => 'خیر',
		3 => 'نیاز ندارد',
	];

	public const HAS_OPTIONS = [
		1 => 'دارد',
		2 => 'ندارد'
	];

    public const THREE_TYPE_STATUSES = [
		1 => 'در حال بررسی',
		2 => 'تایید شده',
		3 => 'عدم تایید',
	];
    
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (Schema::hasColumn($model->getTable(), 'created_by')) {
                $model->created_by = auth()->id();
            }
        });

        static::updating(function ($model) {
            if (Schema::hasColumn($model->getTable(), 'updated_by')) {
                $model->updated_by = auth()->id();
            }
        });

        static::updating(function ($model) {
            if (Schema::hasColumn($model->getTable(), 'deleted_by')) {
                $model->deleted_by = auth()->id();
            }
        });
    }
}
