<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Movie;
use App\Models\Review;
use App\Models\VideoDownload;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class MovieController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Movie::query();

        if ($request->filled('search')) {
            $search = $request->string('search')->toString();
            $query->where(function ($builder) use ($search) {
                $builder->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('genre') && $request->genre !== 'Semua') {
            $query->where('genre', $request->genre);
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        // Hanya tampilkan film yang statusnya disetujui/published atau film bawaan sistem
        $query->where(function ($builder) {
            $builder->where('status', 'published')
                ->orWhereNull('status');
        });

        $movies = $query->orderByDesc('is_featured')->orderByDesc('created_at')->get();

        return response()->json($movies->map(fn (Movie $movie) => $movie->toFrontendArray())->values());
    }

    public function show(Movie $movie): JsonResponse
    {
        return response()->json($movie->toFrontendArray());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules());
        $validated['video_url'] = Movie::sanitizeVideoUrl($validated['video_url'] ?? null);
        $validated['image_url'] = Movie::sanitizeImageUrl($validated['image_url'] ?? null, $validated['title']);
        $movie = Movie::create($validated);

        return response()->json($movie->toFrontendArray(), 201);
    }

    public function update(Request $request, Movie $movie): JsonResponse
    {
        $validated = $request->validate($this->rules($movie));
        if (array_key_exists('video_url', $validated)) {
            $rawVideoUrl = trim((string) ($validated['video_url'] ?? ''));
            $validated['video_url'] = ($rawVideoUrl !== '' && !str_starts_with(strtolower($rawVideoUrl), 'blob:'))
                ? Movie::sanitizeVideoUrl($rawVideoUrl)
                : Movie::sanitizeVideoUrl($movie->video_url);
        }
        if (array_key_exists('image_url', $validated)) {
            $rawImageUrl = trim((string) ($validated['image_url'] ?? ''));
            $validated['image_url'] = $rawImageUrl === ''
                ? ''
                : (str_starts_with(strtolower($rawImageUrl), 'blob:')
                    ? Movie::sanitizeImageUrl($movie->image_url, $validated['title'])
                    : Movie::sanitizeImageUrl($rawImageUrl, $validated['title']));
        }
        $movie->update($validated);

        return response()->json($movie->fresh()->toFrontendArray());
    }

    public function destroy(Movie $movie): JsonResponse
    {
        $movie->delete();
        return response()->json(['message' => 'Film berhasil dihapus.']);
    }

    public function genres(): JsonResponse
    {
        return response()->json(Movie::query()->select('genre')->distinct()->orderBy('genre')->pluck('genre'));
    }

    public function recordDownload(Request $request): JsonResponse
    {
        $validated = $request->validate([
            // Nullable agar film dari fallback/frontend lama tetap bisa dicatat.
            'movie_id' => ['nullable', 'integer'],
            'movie_title' => ['required', 'string', 'max:180'],
            'user_name' => [$request->user() ? 'nullable' : 'required', 'string', 'max:100'],
            'user_email' => [$request->user() ? 'nullable' : 'required', 'email', 'max:150'],
        ]);

        // Login email memakai user dari token. Akun Google frontend/demo belum
        // memiliki token Sanctum, jadi identitasnya dibuatkan user biasa di server.
        $downloadUser = $request->user();
        if (!$downloadUser) {
            $downloadUser = User::firstOrCreate(
                ['email' => strtolower($validated['user_email'])],
                [
                    'name' => $validated['user_name'],
                    'password' => bin2hex(random_bytes(24)),
                    'role' => 'user',
                ]
            );
        }

        $movie = $validated['movie_id']
            ? Movie::find($validated['movie_id'])
            : null;
        $movieId = $movie?->id;
        if (!$movieId) {
            $movieId = Movie::where('title', $validated['movie_title'])->value('id');
        }

        $download = VideoDownload::updateOrCreate(
            ['user_id' => $downloadUser->id, 'movie_id' => $movieId],
            ['movie_title' => $validated['movie_title'], 'downloaded_at' => now()]
        );

        return response()->json(['message' => 'Unduhan tercatat.', 'downloaded_at' => $download->downloaded_at]);
    }

    public function adminDownloads(): JsonResponse
    {
        $downloads = VideoDownload::with(['user:id,name,email'])
            ->orderByDesc('downloaded_at')
            ->get()
            ->map(fn (VideoDownload $download) => [
                'id' => $download->id,
                'movie_id' => $download->movie_id,
                'movie_title' => $download->movie_title,
                'downloaded_at' => $download->downloaded_at?->toIso8601String(),
                'user' => [
                    'id' => $download->user?->id,
                    'name' => $download->user?->name,
                    'email' => $download->user?->email,
                ],
            ]);

        return response()->json($downloads->values());
    }

    public function reviews(Movie $movie): JsonResponse
    {
        $reviews = $movie->reviews()->get();
        return response()->json($reviews->map(fn (Review $r) => $r->toFrontendArray())->values());
    }

    public function storeReview(Request $request, Movie $movie): JsonResponse
    {
        $validated = $request->validate([
            'author' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:150'],
            'avatar' => ['nullable', 'string', 'max:2048'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $review = $movie->reviews()->create($validated);

        // Optionally recalculate movie rating
        $avg = $movie->reviews()->avg('rating');
        if ($avg) {
            $movie->update(['rating' => round($avg, 1)]);
        }

        return response()->json($review->toFrontendArray(), 201);
    }

    public function destroyReview(Review $review): JsonResponse
    {
        $movie = $review->movie;
        $review->delete();

        if ($movie) {
            $avg = $movie->reviews()->avg('rating');
            $movie->update(['rating' => $avg ? round($avg, 1) : 0]);
        }

        return response()->json(['message' => 'Ulasan berhasil dihapus.']);
    }

    public function adminSubmissions(Request $request): JsonResponse
    {
        $submissions = Movie::with('user:id,name,email')
            ->whereNotNull('user_id')
            ->orderByDesc('updated_at')
            ->orderByDesc('created_at')
            ->get();

        return response()->json($submissions->map(fn (Movie $m) => $m->toFrontendArray())->values());
    }

    public function approveSubmission(Request $request, Movie $movie): JsonResponse
    {
        $movie->update([
            'status' => 'published',
            'rejection_reason' => null,
        ]);

        return response()->json([
            'message' => "Film '{$movie->title}' berhasil disetujui dan sekarang tayang di katalog publik.",
            'movie' => $movie->fresh()->toFrontendArray(),
        ]);
    }

    public function rejectSubmission(Request $request, Movie $movie): JsonResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:500'],
        ]);

        $movie->update([
            'status' => 'rejected',
            'rejection_reason' => $validated['reason'],
        ]);

        return response()->json([
            'message' => "Pengajuan film '{$movie->title}' telah ditolak.",
            'movie' => $movie->fresh()->toFrontendArray(),
        ]);
    }

    public function uploadVideo(Request $request): JsonResponse
    {
        $request->validate([
            'video' => ['required', 'file', 'max:2097152'],
        ]);

        $file = $request->file('video');
        $extension = strtolower($file->getClientOriginalExtension() ?: 'mp4');
        $allowedExtensions = ['mp4', 'webm', 'm4v', 'mov', 'ogg', 'ogv', 'mkv'];
        if (!in_array($extension, $allowedExtensions, true)) {
            return response()->json([
                'message' => 'Format video tidak didukung. Gunakan file MP4, WebM, MOV, atau M4V.',
            ], 422);
        }

        $safeBase = preg_replace('/[^a-zA-Z0-9_\.-]/', '_', $file->getClientOriginalName());
        $filename = time() . '_' . $safeBase;

        $destination = public_path('videos/uploads');
        if (!file_exists($destination)) {
            mkdir($destination, 0777, true);
        }
        $file->move($destination, $filename);

        $fullPath = $destination . '/' . $filename;
        $size = file_exists($fullPath) ? filesize($fullPath) : 0;

        foreach ([base_path('../frontend/public/videos/uploads'), base_path('../public/videos/uploads')] as $mirrorDir) {
            if (!file_exists($mirrorDir)) {
                @mkdir($mirrorDir, 0777, true);
            }
            @copy($fullPath, $mirrorDir . '/' . $filename);
        }

        $url = '/videos/uploads/' . $filename;

        return response()->json([
            'message' => 'Video film asli berhasil diunggah.',
            'url' => $url,
            'stream_url' => url('api/videos/uploads/' . $filename),
            'absolute_url' => url('videos/uploads/' . $filename),
            'filename' => $filename,
            'size' => $size,
        ]);
    }

    public function uploadPoster(Request $request): JsonResponse
    {
        $request->validate([
            'poster' => ['required', 'file', 'max:15360'],
        ]);

        $stored = self::storePosterFile($request->file('poster'));
        if (isset($stored['error'])) {
            return response()->json(['message' => $stored['error']], 422);
        }

        return response()->json([
            'message' => 'Foto poster film berhasil diunggah.',
            'url' => $stored['url'],
            'image_url' => $stored['image_url'],
            'absolute_url' => $stored['absolute_url'],
            'filename' => $stored['filename'],
            'size' => $stored['size'],
        ]);
    }

    public function updatePoster(Request $request, Movie $movie): JsonResponse
    {
        if ($request->hasFile('poster')) {
            $request->validate(['poster' => ['required', 'file', 'max:15360']]);
            $stored = self::storePosterFile($request->file('poster'));
            if (isset($stored['error'])) {
                return response()->json(['message' => $stored['error']], 422);
            }
            $nextImageUrl = $stored['url'];
        } else {
            $validated = $request->validate([
                'image_url' => ['nullable', 'string', 'max:2048'],
            ]);
            $nextImageUrl = Movie::sanitizeImageUrl($validated['image_url'] ?? '', $movie->title);
        }

        $movie->update(['image_url' => $nextImageUrl]);

        return response()->json([
            'message' => "Poster film '{$movie->title}' berhasil diperbarui.",
            'movie' => $movie->fresh()->toFrontendArray(),
        ]);
    }

    public static function storePosterFile(UploadedFile $file): array
    {
        $extension = strtolower($file->getClientOriginalExtension() ?: '');
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];
        if (!in_array($extension, $allowedExtensions, true)) {
            return ['error' => 'Format foto poster tidak didukung. Gunakan file JPG, PNG, WebP, GIF, atau AVIF.'];
        }

        $detectedMime = strtolower((string) $file->getMimeType());
        if ($detectedMime !== '' && $detectedMime !== 'application/octet-stream' && !str_starts_with($detectedMime, 'image/')) {
            return ['error' => 'File yang diunggah bukan foto gambar yang valid.'];
        }
        if ($detectedMime === 'image/svg+xml') {
            return ['error' => 'Format SVG tidak diizinkan untuk foto poster.'];
        }

        $safeBase = preg_replace('/[^a-zA-Z0-9_\.-]/', '_', $file->getClientOriginalName());
        $filename = time() . '_' . bin2hex(random_bytes(4)) . '_' . $safeBase;

        $destination = public_path('images/posters');
        if (!file_exists($destination)) {
            mkdir($destination, 0777, true);
        }
        $file->move($destination, $filename);

        $fullPath = $destination . '/' . $filename;
        $size = file_exists($fullPath) ? filesize($fullPath) : 0;

        $mirrorDirs = [
            base_path('../frontend/public/images/posters'),
            base_path('../public/images/posters'),
        ];
        if (is_dir(base_path('../dist/images'))) {
            $mirrorDirs[] = base_path('../dist/images/posters');
        }
        if (is_dir(base_path('../frontend/dist/images'))) {
            $mirrorDirs[] = base_path('../frontend/dist/images/posters');
        }
        foreach ($mirrorDirs as $mirrorDir) {
            if (!file_exists($mirrorDir)) {
                @mkdir($mirrorDir, 0777, true);
            }
            @copy($fullPath, $mirrorDir . '/' . $filename);
        }

        $url = '/images/posters/' . $filename;

        return [
            'url' => $url,
            'image_url' => url('api/images/posters/' . $filename),
            'absolute_url' => url('images/posters/' . $filename),
            'filename' => $filename,
            'size' => $size,
        ];
    }

    public function serveImage(Request $request, string $path): Response
    {
        $cleanPath = ltrim(str_replace('\\', '/', $path), '/');
        if ($cleanPath === '' || str_contains($cleanPath, '..')) {
            abort(404);
        }

        $baseDir = realpath(public_path('images'));
        if (!$baseDir) {
            abort(404);
        }

        $candidate = realpath($baseDir . DIRECTORY_SEPARATOR . $cleanPath);
        if (!$candidate || !str_starts_with($candidate, $baseDir) || !is_file($candidate)) {
            abort(404);
        }

        $ext = strtolower(pathinfo($candidate, PATHINFO_EXTENSION));
        $mimeTypes = [
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'webp' => 'image/webp',
            'gif' => 'image/gif',
            'avif' => 'image/avif',
            'svg' => 'image/svg+xml',
        ];
        $mime = $mimeTypes[$ext] ?? 'application/octet-stream';

        return response()->file($candidate, [
            'Content-Type' => $mime,
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    public function streamVideo(Request $request, string $path): Response
    {
        $cleanPath = ltrim(str_replace('\\', '/', $path), '/');
        if ($cleanPath === '' || str_contains($cleanPath, '..')) {
            abort(404);
        }

        $baseDir = realpath(public_path('videos'));
        if (!$baseDir) {
            abort(404);
        }

        $candidate = realpath($baseDir . DIRECTORY_SEPARATOR . $cleanPath);
        if (!$candidate || !str_starts_with($candidate, $baseDir) || !is_file($candidate)) {
            abort(404);
        }

        $ext = strtolower(pathinfo($candidate, PATHINFO_EXTENSION));
        $mimeTypes = [
            'mp4' => 'video/mp4',
            'm4v' => 'video/mp4',
            'webm' => 'video/webm',
            'ogg' => 'video/ogg',
            'ogv' => 'video/ogg',
            'mov' => 'video/quicktime',
            'mkv' => 'video/x-matroska',
        ];
        $mime = $mimeTypes[$ext] ?? 'application/octet-stream';
        $size = filesize($candidate);
        if ($size === 0) {
            return response('', 200, [
                'Content-Type' => $mime,
                'Content-Length' => '0',
                'Accept-Ranges' => 'bytes',
            ]);
        }

        $start = 0;
        $end = $size - 1;
        $status = 200;

        $headers = [
            'Content-Type' => $mime,
            'Accept-Ranges' => 'bytes',
            'Cache-Control' => 'public, max-age=3600',
        ];

        $rangeHeader = $request->header('Range');
        if ($rangeHeader && preg_match('/bytes=(\d*)-(\d*)/i', $rangeHeader, $matches)) {
            $rangeStart = $matches[1] !== '' ? (int) $matches[1] : null;
            $rangeEnd = $matches[2] !== '' ? (int) $matches[2] : null;

            if ($rangeStart === null && $rangeEnd !== null) {
                $start = max(0, $size - $rangeEnd);
                $end = $size - 1;
            } else {
                $start = $rangeStart ?? 0;
                $end = $rangeEnd !== null ? min($rangeEnd, $size - 1) : $size - 1;
            }

            if ($start > $end || $start >= $size) {
                return response('', 416, [
                    'Content-Range' => "bytes */{$size}",
                ]);
            }

            $status = 206;
            $headers['Content-Range'] = "bytes {$start}-{$end}/{$size}";
        }

        $length = $end - $start + 1;
        $headers['Content-Length'] = (string) $length;

        return response()->stream(function () use ($candidate, $start, $length) {
            $stream = fopen($candidate, 'rb');
            if (!$stream) {
                return;
            }
            fseek($stream, $start);
            $remaining = $length;
            while ($remaining > 0 && !feof($stream)) {
                $chunk = fread($stream, min(1024 * 64, $remaining));
                if ($chunk === false) {
                    break;
                }
                echo $chunk;
                $remaining -= strlen($chunk);
                if (ob_get_level() > 0) {
                    ob_flush();
                }
                flush();
            }
            fclose($stream);
        }, $status, $headers);
    }

    private function rules(?Movie $movie = null): array
    {
        return [
            'title' => ['required', 'string', 'max:180'],
            'genre' => ['required', 'string', 'max:80'],
            'year' => ['required', 'integer', 'min:1888', 'max:2100'],
            'rating' => ['nullable', 'numeric', 'min:0', 'max:10'],
            'duration' => ['nullable', 'string', 'max:40'],
            'category' => ['nullable', Rule::in(['Trending', 'Popular', 'New'])],
            'image_url' => ['nullable', 'string', 'max:2048'],
            'description' => ['nullable', 'string', 'max:5000'],
            'video_url' => ['nullable', 'string', 'max:2048'],
            'trailer_url' => ['nullable', 'string', 'max:2048'],
            'is_featured' => ['sometimes', 'boolean'],
        ];
    }
}
