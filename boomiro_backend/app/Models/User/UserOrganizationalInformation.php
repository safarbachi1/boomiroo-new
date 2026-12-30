<?php

namespace App\Models\User;

use App\Models\Organization\Position;
use App\Models\Organization\Structure;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserOrganizationalInformation extends Model
{
    protected $table    = 'user_organizational_information';
    protected $fillable = ['structure_id', 'position_id'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function structure(): BelongsTo
    {
        return $this->belongsTo(Structure::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }
}
