<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InstallmentRequest extends Model
{
    use HasFactory;


    protected $fillable = ['passenger_id', 'accommodation_id', 'tour_id', 'price', 'status', 'info', 'admin_comment', 'installments_count', 'down_payment','reservation_id'];
    public const STATUSES = [
        'pending_review' => 'در حال بررسی',
        'approved' => 'تایید شده',
        'rejected' => 'رد شده',
    ];

    public function getStatusLabel(): string
    {
        return self::STATUSES[$this->status] ?? $this->status;
    }
    public function passenger()
    {
        return $this->belongsTo(Passenger::class);
    }
    public function accommodation()
    {
        return $this->belongsTo(Accommodation::class);
    }
    public function tour()
    {
        return $this->belongsTo(Tour::class);
    }
    public function documents()
    {
        return $this->hasMany(InstallmentDocument::class);
    }
    public function payments()
    {
        return $this->hasMany(InstallmentPayment::class);
    }
}
