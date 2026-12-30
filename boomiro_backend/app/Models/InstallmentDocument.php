<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InstallmentDocument extends Model
{
    use HasFactory;

    protected $fillable = ['installment_request_id','type','path'];

    public function request() { return $this->belongsTo(InstallmentRequest::class, 'installment_request_id'); }
}