<?php

namespace App\Models;

use App\Models\Location\City;
use App\Models\Location\Province;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Schema;


class Passenger extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'passengers';

    protected $fillable = [
        'full_name',
        'mobile',
        'landline',
        'password',
        'state',
        'gender',
        'email',
        'province_id',
        'passport_code',
        'city_id',
        'address',
        'birth_date',
        'card_number',
        'wallet_amount',
        'avatar',
        'type',
        'national_code',
        'postal_code',
        'father_name',
        'education_id',
        'nationality',
        'religion_id',
        'mazhab_id',
        'marital_status',
        'bank_type',
        'sheba_number',
        'branch_head_id',
        'national_card_image',
        'birth_certificate_image',
        'tour_leader_card_image',
        'created_by', 'updated_by', 'deleted_by'
    ];
    const gender = [
        0 => 'زن',
        1 => 'مرد',
    ];
    const marital = [
        'single' => 'مجرد',
        'married' => 'متاهل',
    ];
    const TYPE_TRAVELER = 0;
    const TYPE_BOOMBAAN = 1;
    const TYPE_TOUR_LEADER = 2;
    const TYPE_ADMIN = 3;

    const TYPES = [
        self::TYPE_TRAVELER => 'مسافر',
        self::TYPE_BOOMBAAN => 'بومبان',
        self::TYPE_TOUR_LEADER => 'تور لیدر',
        self::TYPE_ADMIN => 'بومبان + تور لیدر',
    ];

    // نقش‌های ترکیبی برای ادمین پنل
    const ROLES = [
        'traveler' => 'مسافر',
        'boombaan' => 'بومبان', 
        'tour_leader' => 'تور لیدر',
        'admin' => 'بومبان + تور لیدر',
        'boombaan_tour_leader' => 'بومبان + تور لیدر',
    ];
    public function scopeTraveler($query)
    {
        return $query->where('type', self::TYPE_TRAVELER);
    }

    public function scopeBoombaan($query)
    {
        return $query->where('type', self::TYPE_BOOMBAAN);
    }

    public function scopeTourLeader($query)
    {
        return $query->where('type', self::TYPE_TOUR_LEADER);
    }

    public function scopeAdmin($query)
    {
        return $query->where('type', self::TYPE_ADMIN);
    }

    // بررسی نقش‌های کاربر
    public function isTraveler(): bool
    {
        return $this->type === self::TYPE_TRAVELER;
    }

    public function isBoombaan(): bool
    {
        return $this->type === self::TYPE_BOOMBAAN || $this->type === self::TYPE_ADMIN;
    }

    public function isTourLeader(): bool
    {
        return $this->type === self::TYPE_TOUR_LEADER || $this->type === self::TYPE_ADMIN;
    }

    public function isAdmin(): bool
    {
        return $this->type === self::TYPE_ADMIN;
    }

    public function hasRole(string $role): bool
    {
        return match($role) {
            'traveler' => $this->isTraveler(),
            'boombaan' => $this->isBoombaan(),
            'tour_leader' => $this->isTourLeader(),
            'admin' => $this->isAdmin(),
            default => false,
        };
    }
    public function province()
    {
        return $this->belongsTo(Province::class);
    }
    public function city()
    {
        return $this->belongsTo(City::class);
    }

    public function accommodations()
    {
        return $this->hasMany(Accommodation::class, 'boombaan_id');
    }
    public function religion()
    {
        return $this->belongsTo(Religion::class);
    }

    public function mazhab()
    {
        return $this->belongsTo(Mazhab::class);
    }

    public function bankType()
    {
        return $this->belongsTo(BankType::class);
    }

    public function education()
    {
        return $this->belongsTo(Education::class);
    }
    public function favorites()
    {
        return $this->hasMany(Favorite::class, 'passenger_id');
    }
    public function tourReservations()
    {
        return $this->hasMany(\App\Models\TourReservation::class, 'passenger_id');
    }

    public function accommodationReservations()
    {
        return $this->hasMany(\App\Models\AccommodationReservation::class, 'passenger_id');
    }
   protected static function boot()
    {
        parent::boot();
    
        static::creating(function ($model) {
            if (Schema::hasColumn($model->getTable(), 'created_by')) {
                $model->created_by = auth()->id() ?? 0;
            }
        });
    
        static::updating(function ($model) {
            if (Schema::hasColumn($model->getTable(), 'updated_by')) {
                $model->updated_by = auth()->id() ?? 0;
            }
        });
    
        static::deleting(function ($model) {
            if (Schema::hasColumn($model->getTable(), 'deleted_by')) {
                $model->deleted_by = auth()->id() ?? 0;
                $model->saveQuietly();
            }
        });
    }

}
