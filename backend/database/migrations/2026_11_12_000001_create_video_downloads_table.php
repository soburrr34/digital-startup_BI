<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('video_downloads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('movie_id')->nullable()->constrained('movies')->nullOnDelete();
            $table->string('movie_title', 180);
            $table->timestamp('downloaded_at')->useCurrent();
            $table->timestamps();

            // Satu user cukup dicatat sekali per film; tanggal tetap dapat diperbarui.
            $table->unique(['user_id', 'movie_id']);
            $table->index(['movie_id', 'downloaded_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('video_downloads');
    }
};
