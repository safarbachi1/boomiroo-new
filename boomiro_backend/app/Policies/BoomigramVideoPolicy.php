<?php

namespace App\Policies;

use App\Models\User;
use App\Models\BoomigramVideo;
use Illuminate\Auth\Access\HandlesAuthorization;

class BoomigramVideoPolicy
{
    use HandlesAuthorization;

    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->can('view_any_boomigram::video');
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, BoomigramVideo $boomigramVideo): bool
    {
        return $user->can('view_boomigram::video');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->can('create_boomigram::video');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, BoomigramVideo $boomigramVideo): bool
    {
        return $user->can('update_boomigram::video');
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, BoomigramVideo $boomigramVideo): bool
    {
        return $user->can('delete_boomigram::video');
    }

    /**
     * Determine whether the user can bulk delete.
     */
    public function deleteAny(User $user): bool
    {
        return $user->can('delete_any_boomigram::video');
    }

    /**
     * Determine whether the user can permanently delete.
     */
    public function forceDelete(User $user, BoomigramVideo $boomigramVideo): bool
    {
        return $user->can('force_delete_boomigram::video');
    }

    /**
     * Determine whether the user can permanently bulk delete.
     */
    public function forceDeleteAny(User $user): bool
    {
        return $user->can('force_delete_any_boomigram::video');
    }

    /**
     * Determine whether the user can restore.
     */
    public function restore(User $user, BoomigramVideo $boomigramVideo): bool
    {
        return $user->can('restore_boomigram::video');
    }

    /**
     * Determine whether the user can bulk restore.
     */
    public function restoreAny(User $user): bool
    {
        return $user->can('restore_any_boomigram::video');
    }

    /**
     * Determine whether the user can replicate.
     */
    public function replicate(User $user, BoomigramVideo $boomigramVideo): bool
    {
        return $user->can('replicate_boomigram::video');
    }

    /**
     * Determine whether the user can reorder.
     */
    public function reorder(User $user): bool
    {
        return $user->can('reorder_boomigram::video');
    }
}
