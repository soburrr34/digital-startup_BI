<?php

namespace Tests\Feature;

use App\Models\Movie;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class PosterAndGoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_upload_poster_stores_and_serves_image_and_rejects_invalid_files(): void
    {
        $invalidFile = UploadedFile::fake()->createWithContent('evil.svg', '<svg></svg>');
        $this->postJson('/api/upload/poster', ['poster' => $invalidFile])
            ->assertStatus(422);

        $image = UploadedFile::fake()->image('my_poster.jpg', 300, 420);
        $response = $this->postJson('/api/upload/poster', ['poster' => $image]);

        $response->assertOk()
            ->assertJsonStructure(['url', 'image_url', 'filename', 'size']);

        $filename = $response->json('filename');
        $this->assertStringStartsWith('/images/posters/', (string) $response->json('url'));
        $uploadedPath = public_path('images/posters/' . $filename);
        $this->assertFileExists($uploadedPath);

        try {
            $served = $this->get('/api/images/posters/' . $filename);
            $served->assertOk();
            $this->assertSame('image/jpeg', $served->headers->get('Content-Type'));

            $this->get('/api/images/../.env')->assertNotFound();
        } finally {
            @unlink($uploadedPath);
            @unlink(base_path('../frontend/public/images/posters/' . $filename));
            @unlink(base_path('../public/images/posters/' . $filename));
            @unlink(base_path('../dist/images/posters/' . $filename));
            @unlink(base_path('../frontend/dist/images/posters/' . $filename));
        }
    }

    public function test_movie_preserves_uploaded_poster_and_does_not_default_to_spiderman(): void
    {
        $creator = User::create([
            'name' => 'Kreator Test',
            'email' => 'kreator@example.com',
            'password' => 'password123',
            'role' => 'creator',
        ]);

        $withPoster = $this->actingAs($creator)->postJson('/api/creator/movies', [
            'title' => 'Film Baru',
            'genre' => 'Drama',
            'year' => 2026,
            'image_url' => '/images/posters/custom_poster.jpg',
        ]);
        $withPoster->assertCreated()
            ->assertJsonPath('movie.image', '/images/posters/custom_poster.jpg')
            ->assertJsonPath('movie.image_url', '/images/posters/custom_poster.jpg');

        $withoutPoster = $this->actingAs($creator)->postJson('/api/creator/movies', [
            'title' => 'Film Tanpa Poster',
            'genre' => 'Action',
            'year' => 2026,
            'image_url' => '',
        ]);
        $withoutPoster->assertCreated()
            ->assertJsonPath('movie.image', '')
            ->assertJsonPath('movie.image_url', '');

        $legacyAccident = Movie::create([
            'title' => 'Film Lama',
            'genre' => 'Comedy',
            'year' => 2026,
            'image_url' => 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=85',
            'status' => 'published',
        ]);
        $this->assertSame('', $legacyAccident->toFrontendArray()['image']);

        $spiderman = Movie::create([
            'title' => 'Spider-Man: Brand New Day',
            'genre' => 'Action',
            'year' => 2026,
            'image_url' => 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=85',
            'status' => 'published',
        ]);
        $this->assertNotSame('', $spiderman->toFrontendArray()['image']);
    }

    public function test_google_auth_issues_sanctum_token_for_creator_and_blocks_admin_email(): void
    {
        User::create([
            'name' => 'Administrator',
            'email' => 'admin@nontonsantuy.id',
            'password' => 'admin12345',
            'role' => 'admin',
        ]);

        $this->postJson('/api/auth/google', [
            'name' => 'Fake Admin',
            'email' => 'admin@nontonsantuy.id',
        ])->assertStatus(403);

        $authResponse = $this->postJson('/api/auth/google', [
            'name' => 'Sobur Google',
            'email' => 'sobur.google@gmail.com',
            'picture' => 'https://example.com/avatar.png',
        ]);

        $authResponse->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'role', 'picture', 'isGoogle']])
            ->assertJsonPath('user.email', 'sobur.google@gmail.com')
            ->assertJsonPath('user.isGoogle', true);

        $token = $authResponse->json('token');
        $this->assertNotEmpty($token);

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/creator/movies', [
                'title' => 'Film Dari Akun Google',
                'genre' => 'Sci-Fi',
                'year' => 2026,
                'image_url' => '/images/posters/google_creator.png',
            ])
            ->assertCreated()
            ->assertJsonPath('movie.creator_name', 'Sobur Google')
            ->assertJsonPath('movie.image', '/images/posters/google_creator.png');
    }

    public function test_dedicated_update_poster_endpoint_for_creator_and_admin_cannot_manage_movies(): void
    {
        $admin = User::create([
            'name' => 'Admin Test',
            'email' => 'admin2@nontonsantuy.id',
            'password' => 'admin12345',
            'role' => 'admin',
        ]);
        $creator = User::create([
            'name' => 'Kreator Pemilik',
            'email' => 'owner@example.com',
            'password' => 'password123',
            'role' => 'creator',
        ]);
        $otherCreator = User::create([
            'name' => 'Kreator Lain',
            'email' => 'other@example.com',
            'password' => 'password123',
            'role' => 'creator',
        ]);

        $movie = Movie::create([
            'user_id' => $creator->id,
            'creator_name' => $creator->name,
            'title' => 'de-snoopy',
            'genre' => 'Drama',
            'year' => 2026,
            'image_url' => '',
            'status' => 'published',
        ]);

        $this->actingAs($otherCreator)
            ->postJson("/api/creator/movies/{$movie->id}/poster", [
                'image_url' => '/images/posters/hijack.jpg',
            ])
            ->assertStatus(403);

        $this->actingAs($creator)
            ->postJson("/api/creator/movies/{$movie->id}/poster", [
                'image_url' => '/images/posters/creator_updated.jpg',
            ])
            ->assertOk()
            ->assertJsonPath('movie.image', '/images/posters/creator_updated.jpg')
            ->assertJsonPath('movie.image_url', '/images/posters/creator_updated.jpg');

        // Admin hanya akses dashboard: tidak bisa menambahkan atau mengedit film lewat API admin.
        $this->actingAs($admin)
            ->postJson('/api/admin/movies', [
                'title' => 'Film Admin',
                'genre' => 'Drama',
                'year' => 2026,
            ])
            ->assertStatus(404);

        $this->actingAs($admin)
            ->putJson("/api/admin/movies/{$movie->id}", [
                'title' => 'Diubah Admin',
                'genre' => 'Drama',
                'year' => 2026,
            ])
            ->assertStatus(405);

        $this->actingAs($admin)
            ->postJson("/api/admin/movies/{$movie->id}/poster", [
                'image_url' => '/images/posters/admin_updated.jpg',
            ])
            ->assertStatus(404);
    }
}
