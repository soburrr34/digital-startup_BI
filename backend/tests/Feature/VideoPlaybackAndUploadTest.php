<?php

namespace Tests\Feature;

use App\Models\Movie;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class VideoPlaybackAndUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_movies_api_sanitizes_dead_and_blob_video_urls(): void
    {
        Movie::create([
            'title' => 'Dead External Film',
            'genre' => 'Drama',
            'year' => 2026,
            'video_url' => 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
            'status' => 'published',
        ]);

        Movie::create([
            'title' => 'Dead Blob Film',
            'genre' => 'Action',
            'year' => 2026,
            'video_url' => 'blob:http://localhost:5174/1234-5678',
            'status' => 'published',
        ]);

        $response = $this->getJson('/api/movies');

        $response->assertOk()->assertJsonCount(2);
        foreach ($response->json() as $movie) {
            $this->assertSame('/videos/sample.mp4', $movie['video_url']);
            $this->assertSame('/videos/sample.mp4', $movie['videoUrl']);
        }
    }

    public function test_video_stream_supports_byte_range_requests_and_blocks_traversal(): void
    {
        $full = $this->get('/api/videos/sample.mp4');
        $full->assertOk();
        $this->assertSame('video/mp4', $full->headers->get('Content-Type'));
        $this->assertSame('bytes', $full->headers->get('Accept-Ranges'));

        $partial = $this->withHeaders(['Range' => 'bytes=0-1023'])
            ->get('/api/videos/sample.mp4');
        $partial->assertStatus(206);
        $this->assertStringStartsWith('bytes 0-1023/', (string) $partial->headers->get('Content-Range'));
        $this->assertSame('1024', (string) $partial->headers->get('Content-Length'));

        $this->get('/api/videos/../.env')->assertNotFound();
    }

    public function test_upload_video_stores_and_streams_mp4_file(): void
    {
        $file = UploadedFile::fake()->createWithContent('test_movie.mp4', str_repeat('M', 2048));

        $response = $this->postJson('/api/upload/video', [
            'video' => $file,
        ]);

        $response->assertOk()
            ->assertJsonStructure(['url', 'stream_url', 'filename', 'size']);

        $filename = $response->json('filename');
        $uploadedPath = public_path('videos/uploads/' . $filename);
        $this->assertFileExists($uploadedPath);

        try {
            $stream = $this->withHeaders(['Range' => 'bytes=0-511'])
                ->get('/api/videos/uploads/' . $filename);
            $stream->assertStatus(206);
        } finally {
            @unlink($uploadedPath);
            @unlink(base_path('../frontend/public/videos/uploads/' . $filename));
            @unlink(base_path('../public/videos/uploads/' . $filename));
        }
    }

    public function test_creator_store_and_reviews_endpoint_work_cleanly(): void
    {
        $creator = User::create([
            'name' => 'Fajar',
            'email' => 'fajar@example.com',
            'password' => 'password123',
            'role' => 'creator',
        ]);

        $res = $this->actingAs($creator)->postJson('/api/creator/movies', [
            'title' => 'de-snoopy',
            'genre' => 'Drama',
            'year' => 2026,
            'video_url' => 'blob:http://localhost:5174/dead-blob',
        ]);

        $res->assertCreated()
            ->assertJsonPath('movie.video_url', '/videos/sample.mp4')
            ->assertJsonPath('movie.status', 'pending_approval')
            ->assertJsonPath('movie.payment_status', 'paid')
            ->assertJsonPath('movie.payment_amount', 0);

        $movieId = $res->json('movie.id');
        $this->getJson("/api/movies/{$movieId}/reviews")->assertOk()->assertJsonCount(0);
    }
}
