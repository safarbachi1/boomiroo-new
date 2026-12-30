<?php
namespace App\Models;



use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PassengerWalletTransactions extends Model
{
    use HasFactory;

    protected $fillable = ['reservation_id','before_wallet','after_wallet','amount','type','section','passenger_id','state','online_payment','description','passenger_wallet_transactionable_id','passenger_wallet_transactionable_type'];

    public const TYPES = [1=>'شارژ',2=>'کسر'];

  	public const STATES = [
      1=>'ثبت اولیه',
      2=>'ورود به درگاه پرداخت',
      3=>'پرداخت موفق',
    ];

  	public const SECTIONS = [
      1=>'رزرو اقامتگاه',
      2=>'رزرو تور',
      3=>'شارژ-کسر در پنل',
      4=>'شارژ کیف پول',
      5=>'پرداخت قسط',
    ];

    public function accommodation()
    {
        return $this->belongsTo(Accommodation::class);
    }
    public function passenger()
    {
        return $this->belongsTo(Passenger::class);
    }
    public function reservationable()
    {
        return $this->morphTo();
    }
}
