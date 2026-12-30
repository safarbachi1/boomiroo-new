<?php

namespace App\Models;

use App\Enums\AlertCategory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Alert extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'message',
        'category',
        'type',
        'priority',
        'alertable_type',
        'alertable_id',
        'passenger_id',
        'is_read',
        'read_at',
        'metadata',
        'expires_at',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'read_at' => 'datetime',
        'expires_at' => 'datetime',
        'metadata' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Types
    const TYPE_INFO = 'info';
    const TYPE_WARNING = 'warning';
    const TYPE_SUCCESS = 'success';
    const TYPE_ERROR = 'error';

    // Priorities
    const PRIORITY_LOW = 'low';
    const PRIORITY_MEDIUM = 'medium';
    const PRIORITY_HIGH = 'high';
    const PRIORITY_URGENT = 'urgent';

    public const TYPES = [
        self::TYPE_INFO => 'اطلاعات',
        self::TYPE_WARNING => 'هشدار',
        self::TYPE_SUCCESS => 'موفقیت',
        self::TYPE_ERROR => 'خطا',
    ];

    public const PRIORITIES = [
        self::PRIORITY_LOW => 'کم',
        self::PRIORITY_MEDIUM => 'متوسط',
        self::PRIORITY_HIGH => 'زیاد',
        self::PRIORITY_URGENT => 'فوری',
    ];

    /**
     * Get the passenger that owns the alert.
     */
    public function passenger(): BelongsTo
    {
        return $this->belongsTo(Passenger::class);
    }

    /**
     * Get the alertable model (polymorphic relationship).
     */
    public function alertable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Mark alert as read.
     */
    public function markAsRead(): bool
    {
        return $this->update([
            'is_read' => true,
            'read_at' => now(),
        ]);
    }

    /**
     * Mark alert as unread.
     */
    public function markAsUnread(): bool
    {
        return $this->update([
            'is_read' => false,
            'read_at' => null,
        ]);
    }

    /**
     * Check if alert is read.
     */
    public function isRead(): bool
    {
        return $this->is_read;
    }

    /**
     * Check if alert is expired.
     */
    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    /**
     * Get the category enum instance.
     */
    public function getCategoryEnum(): AlertCategory
    {
        return AlertCategory::from($this->category);
    }

    /**
     * Get category label.
     */
    public function getCategoryLabelAttribute(): string
    {
        return $this->getCategoryEnum()->getLabel();
    }

    /**
     * Get category color.
     */
    public function getCategoryColorAttribute(): string
    {
        return $this->getCategoryEnum()->getColor();
    }

    /**
     * Get category color class.
     */
    public function getCategoryColorClassAttribute(): string
    {
        return $this->getCategoryEnum()->getColorClass();
    }

    /**
     * Get category icon.
     */
    public function getCategoryIconAttribute(): string
    {
        return $this->getCategoryEnum()->getIcon();
    }

    /**
     * Get type label.
     */
    public function getTypeLabelAttribute(): string
    {
        return self::TYPES[$this->type] ?? $this->type;
    }

    /**
     * Get priority label.
     */
    public function getPriorityLabelAttribute(): string
    {
        return self::PRIORITIES[$this->priority] ?? $this->priority;
    }

    /**
     * Scope for unread alerts.
     */
    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    /**
     * Scope for read alerts.
     */
    public function scopeRead($query)
    {
        return $query->where('is_read', true);
    }

    /**
     * Scope for specific category.
     */
    public function scopeCategory($query, AlertCategory $category)
    {
        return $query->where('category', $category->value);
    }

    /**
     * Scope for specific type.
     */
    public function scopeType($query, string $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope for specific priority.
     */
    public function scopePriority($query, string $priority)
    {
        return $query->where('priority', $priority);
    }

    /**
     * Scope for non-expired alerts.
     */
    public function scopeNotExpired($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('expires_at')
              ->orWhere('expires_at', '>', now());
        });
    }

    /**
     * Scope for expired alerts.
     */
    public function scopeExpired($query)
    {
        return $query->where('expires_at', '<=', now());
    }

    /**
     * Scope for passenger alerts.
     */
    public function scopeForPassenger($query, int $passengerId)
    {
        return $query->where('passenger_id', $passengerId);
    }

    /**
     * Scope for specific alertable model.
     */
    public function scopeForAlertable($query, $alertable)
    {
        return $query->where('alertable_type', get_class($alertable))
                    ->where('alertable_id', $alertable->id);
    }
}
