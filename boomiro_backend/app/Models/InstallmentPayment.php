<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InstallmentPayment extends Model
{
    use HasFactory;

    protected $fillable = ['installment_request_id','installment_number','amount','due_date','is_paid','paid_at'];

    public function request() { return $this->belongsTo(InstallmentRequest::class, 'installment_request_id'); }
}