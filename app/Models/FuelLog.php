<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class FuelLog extends Model
{
    use LogsActivity;

    protected $fillable = [
        'vehicle_id',
        'booking_id',
        'filled_at',
        'liters',
        'cost',
        'odometer',
        'note',
    ];

    protected function casts(): array
    {
        return [
            'filled_at' => 'date:Y-m-d',
            'liters' => 'float',
            'cost' => 'float',
            'odometer' => 'integer',
        ];
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('master')
            ->logFillable()
            ->logOnlyDirty()
            ->setDescriptionForEvent(fn (string $event) => match ($event) {
                'created' => 'Catatan BBM ditambahkan',
                'deleted' => 'Catatan BBM dihapus',
                default => 'Catatan BBM diubah',
            });
    }
}
