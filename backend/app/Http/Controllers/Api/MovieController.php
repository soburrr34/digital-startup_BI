<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Movie;
use App\Models\Review;
use App\Models\VideoDownload;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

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
        $movie = Movie::create($validated);

        return response()->json($movie->toFrontendArray(), 201);
    }

    public function update(Request $request, Movie $movie): JsonResponse
    {
        $validated = $request->validate($this->rules($movie));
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
            'video' => ['required', 'file', 'max:512000'],
        ]);

        $file = $request->file('video');
        $extension = $file->getClientOriginalExtension() ?: 'mp4';
        $filename = time() . '_' . preg_replace('/[^a-zA-Z0-9_\.-]/', '_', $file->getClientOriginalName());

        $destination = public_path('videos/uploads');
        if (!file_exists($destination)) {
            mkdir($destination, 0777, true);
        }
        $file->move($destination, $filename);

        $rootDest = base_path('../public/videos/uploads');
        if (!file_exists($rootDest)) {
            @mkdir($rootDest, 0777, true);
        }
        @copy($destination . '/' . $filename, $rootDest . '/' . $filename);

        $frontendDest = base_path('../frontend/public/videos/uploads');
        if (!file_exists($frontendDest)) {
            @mkdir($frontendDest, 0777, true);
        }
        @copy($destination . '/' . $filename, $frontendDest . '/' . $filename);

        $url = '/videos/uploads/' . $filename;

        return response()->json([
            'message' => 'Video film asli berhasil diunggah.',
            'url' => $url,
            'absolute_url' => url('videos/uploads/' . $filename),
            'filename' => $filename,
            'size' => file_exists($destination . '/' . $filename) ? filesize($destination . '/' . $filename) : 0,
        ]);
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
            'image_url' => ['nullable', 'url', 'max:2048'],
            'description' => ['nullable', 'string', 'max:5000'],
            'video_url' => ['nullable', 'string', 'max:2048'],
            'trailer_url' => ['nullable', 'string', 'max:2048'],
            'is_featured' => ['sometimes', 'boolean'],
        ];
    }
}
