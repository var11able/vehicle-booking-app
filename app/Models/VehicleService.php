<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class VehicleService extends Model
{
    use LogsActivity;

    protected $fillable = [
        'vehicle_id',
        'scheduled_at',
        'description',
        'status',
        'completed_at',
        'cost',
        'odometer',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_at' => 'date:Y-m-d',
            'completed_at' => 'date:Y-m-d',
            'cost' => 'float',
            'odometer' => 'integer',
        ];
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('master')
            ->logFillable()
            ->logOnlyDirty()
            ->setDescriptionForEvent(fn (string $event) => match ($event) {
                'created' => 'Jadwal service ditambahkan',
                'deleted' => 'Jadwal service dihapus',
                default => 'Jadwal service diperbarui',
            });
    }
}
