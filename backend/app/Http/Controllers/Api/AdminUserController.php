<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()
            ->withCount(['movies', 'videoDownloads'])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (User $user) => $this->formatUser($user));

        return response()->json($users->values());
    }

    public function updateRole(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'role' => ['required', Rule::in(['user', 'creator', 'admin'])],
        ]);

        if ($request->user()->id === $user->id && $validated['role'] !== 'admin') {
            return response()->json([
                'message' => 'Anda tidak dapat menurunkan role akun admin Anda sendiri.',
            ], 422);
        }

        $user->update(['role' => $validated['role']]);
        $user->loadCount(['movies', 'videoDownloads']);

        return response()->json([
            'message' => "Role akun '{$user->name}' berhasil diubah menjadi {$user->role}.",
            'user' => $this->formatUser($user),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($request->user()->id === $user->id) {
            return response()->json([
                'message' => 'Anda tidak dapat menghapus akun admin Anda sendiri yang sedang aktif.',
            ], 422);
        }

        $name = $user->name;
        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'message' => "Akun user '{$name}' berhasil dihapus.",
        ]);
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role ?? 'user',
            'bio' => $user->bio,
            'movies_count' => (int) ($user->movies_count ?? 0),
            'downloads_count' => (int) ($user->video_downloads_count ?? 0),
            'created_at' => $user->created_at?->toIso8601String(),
        ];
    }
}
