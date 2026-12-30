<?php
namespace App\Models\Organization;

use App\Models\Personnel\Personnel;
use App\Models\User\UserOrganizationalInformation;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrganizationalStructure extends Model
{
    protected $table = 'organizational_structures';
	protected $fillable = ['organization_id', 'parent_id', 'order', 'title'];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
