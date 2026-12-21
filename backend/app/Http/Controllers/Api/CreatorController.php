<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Movie;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class CreatorController extends Controller
{
    public function movies(Request $request): JsonResponse
    {
        $user = $request->user();
        $movies = Movie::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json($movies->map(fn (Movie $m) => $m->toFrontendArray())->values());
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'genre' => ['required', 'string', 'max:80'],
            'year' => ['required', 'integer', 'min:1888', 'max:2100'],
            'duration' => ['nullable', 'string', 'max:40'],
            'category' => ['nullable', Rule::in(['Trending', 'Popular', 'New'])],
            'image_url' => ['nullable', 'string', 'max:2048'],
            'description' => ['nullable', 'string', 'max:5000'],
            'video_url' => ['nullable', 'string', 'max:2048'],
            'trailer_url' => ['nullable', 'string', 'max:2048'],
        ]);

        $movie = Movie::create([
            'user_id' => $user->id,
            'creator_name' => $user->name,
            'title' => $validated['title'],
            'genre' => $validated['genre'],
            'year' => $validated['year'],
            'rating' => 0,
            'duration' => $validated['duration'] ?? '—',
            'category' => $validated['category'] ?? 'New',
            'status' => 'pending_approval',
            'payment_status' => 'paid',
            'payment_method' => 'Gratis (Promo Launching)',
            'payment_amount' => 0,
            'payment_date' => now(),
            'image_url' => Movie::sanitizeImageUrl($validated['image_url'] ?? null, $validated['title']),
            'description' => $validated['description'] ?? 'Belum ada sinopsis.',
            'video_url' => Movie::sanitizeVideoUrl($validated['video_url'] ?? null),
            'trailer_url' => $validated['trailer_url'] ?? null,
            'is_featured' => false,
        ]);

        if ($user->role === 'user') {
            $user->update(['role' => 'creator']);
        }

        return response()->json([
            'message' => 'Film berhasil diunggah secara gratis! Pengajuan Anda sekarang menunggu persetujuan admin.',
            'movie' => $movie->toFrontendArray(),
        ], 201);
    }

    public function update(Request $request, Movie $movie): JsonResponse
    {
        $user = $request->user();
        if ($movie->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['message' => 'Anda tidak memiliki izin mengedit film ini.'], 403);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'genre' => ['required', 'string', 'max:80'],
            'year' => ['required', 'integer', 'min:1888', 'max:2100'],
            'duration' => ['nullable', 'string', 'max:40'],
            'image_url' => ['nullable', 'string', 'max:2048'],
            'description' => ['nullable', 'string', 'max:5000'],
            'video_url' => ['nullable', 'string', 'max:2048'],
            'trailer_url' => ['nullable', 'string', 'max:2048'],
        ]);

        $rawVideoUrl = trim((string) ($validated['video_url'] ?? ''));
        $nextVideoUrl = ($rawVideoUrl !== '' && !str_starts_with(strtolower($rawVideoUrl), 'blob:'))
            ? Movie::sanitizeVideoUrl($rawVideoUrl)
            : Movie::sanitizeVideoUrl($movie->video_url);

        $rawImageUrl = trim((string) ($validated['image_url'] ?? ''));
        $nextImageUrl = array_key_exists('image_url', $validated)
            ? ($rawImageUrl === ''
                ? ''
                : (str_starts_with(strtolower($rawImageUrl), 'blob:')
                    ? Movie::sanitizeImageUrl($movie->image_url, $validated['title'])
                    : Movie::sanitizeImageUrl($rawImageUrl, $validated['title'])))
            : Movie::sanitizeImageUrl($movie->image_url, $validated['title']);

        $updateData = [
            'title' => $validated['title'],
            'genre' => $validated['genre'],
            'year' => $validated['year'],
            'duration' => $validated['duration'] ?? $movie->duration,
            'image_url' => $nextImageUrl,
            'description' => $validated['description'] ?? $movie->description,
            'video_url' => $nextVideoUrl,
            'trailer_url' => $validated['trailer_url'] ?? $movie->trailer_url,
        ];

        // Jika sebelumnya ditolak, setelah diedit otomatis kembali ke pending_approval
        if ($movie->status === 'rejected') {
            $updateData['status'] = 'pending_approval';
            $updateData['rejection_reason'] = null;
        }

        $movie->update($updateData);

        return response()->json([
            'message' => 'Data film berhasil diperbarui.',
            'movie' => $movie->fresh()->toFrontendArray(),
        ]);
    }

    public function updatePoster(Request $request, Movie $movie): JsonResponse
    {
        $user = $request->user();
        if ($movie->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['message' => 'Anda tidak memiliki izin memperbarui poster film ini.'], 403);
        }

        if ($request->hasFile('poster')) {
            $request->validate(['poster' => ['required', 'file', 'max:15360']]);
            $stored = MovieController::storePosterFile($request->file('poster'));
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

    public function pay(Request $request, Movie $movie): JsonResponse
    {
        $user = $request->user();
        if ($movie->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['message' => 'Akses tidak sah.'], 403);
        }

        $validated = $request->validate([
            'payment_method' => ['required', 'string', 'max:60'],
            'payment_proof' => ['nullable', 'string', 'max:255'],
        ]);

        $movie->update([
            'payment_status' => 'paid',
            'payment_method' => $validated['payment_method'],
            'payment_proof' => $validated['payment_proof'] ?? 'REF-NS-' . strtoupper(bin2hex(random_bytes(4))),
            'payment_date' => now(),
            'status' => 'pending_approval',
        ]);

        return response()->json([
            'message' => 'Pembayaran berhasil dikonfirmasi! Film sekarang menunggu persetujuan (approval) dari admin.',
            'movie' => $movie->fresh()->toFrontendArray(),
        ]);
    }

    public function destroy(Request $request, Movie $movie): JsonResponse
    {
        $user = $request->user();
        if ($movie->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['message' => 'Anda tidak memiliki izin menghapus film ini.'], 403);
        }

        $movie->delete();

        return response()->json(['message' => 'Pengajuan film berhasil dihapus.']);
    }

    public function profile(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'bio' => ['nullable', 'string', 'max:500'],
        ]);

        $user->update([
            'name' => $validated['name'],
            'bio' => $validated['bio'] ?? $user->bio,
            'role' => $user->role === 'admin' ? 'admin' : 'creator',
        ]);

        return response()->json([
            'message' => 'Profil kreator berhasil diperbarui.',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'bio' => $user->bio,
            ],
        ]);
    }
}
