<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

try {
    $movies = App\Models\Movie::all(['id', 'title', 'video_url', 'trailer_url', 'status']);
    echo "COUNT: " . count($movies) . "\n";
    foreach ($movies as $m) {
        echo "ID: {$m->id} | Title: {$m->title} | Video: {$m->video_url} | Trailer: {$m->trailer_url}\n";
    }
} catch (\Throwable $e) {
    echo "DB ERROR: " . $e->getMessage() . "\n";
}
