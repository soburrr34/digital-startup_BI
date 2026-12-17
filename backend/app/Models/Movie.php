<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Movie extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'creator_name',
        'title',
        'genre',
        'year',
        'rating',
        'duration',
        'category',
        'status',
        'payment_status',
        'payment_method',
        'payment_amount',
        'payment_proof',
        'payment_date',
        'rejection_reason',
        'trailer_url',
        'image_url',
        'description',
        'video_url',
        'is_featured',
    ];

    protected $casts = [
        'year' => 'integer',
        'rating' => 'decimal:1',
        'is_featured' => 'boolean',
        'payment_amount' => 'integer',
        'payment_date' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class)->latest();
    }

    public function toFrontendArray(): array
    {
        $videoUrl = self::sanitizeVideoUrl($this->video_url);

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'creator_name' => $this->creator_name ?? ($this->user?->name),
            'title' => $this->title,
            'genre' => $this->genre,
            'year' => $this->year,
            'rating' => (string) $this->rating,
            'duration' => $this->duration,
            'category' => $this->category,
            'status' => $this->status ?? 'published',
            'payment_status' => $this->payment_status ?? 'unpaid',
            'payment_method' => $this->payment_method,
            'payment_amount' => $this->payment_amount ?? 50000,
            'payment_proof' => $this->payment_proof,
            'payment_date' => $this->payment_date?->toIso8601String(),
            'rejection_reason' => $this->rejection_reason,
            'trailer_url' => $this->trailer_url,
            'trailerUrl' => $this->trailer_url,
            'image' => $this->image_url,
            'description' => $this->description,
            'video_url' => $videoUrl,
            'videoUrl' => $videoUrl,
            'is_featured' => $this->is_featured,
        ];
    }

    public static function sanitizeVideoUrl(?string $url): string
    {
        $trimmed = trim((string) $url);
        if (
            $trimmed === ''
            || str_starts_with(strtolower($trimmed), 'blob:')
            || str_contains($trimmed, 'commondatastorage.googleapis.com/gtv-videos-bucket/sample/')
        ) {
            return '/videos/sample.mp4';
        }

        return $trimmed;
    }
}
