<?php

namespace Tests\Feature;

use App\Models\Movie;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminUserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_access_admin_users_endpoints(): void
    {
        $user = User::create([
            'name' => 'Penonton Biasa',
            'email' => 'viewer@example.com',
            'password' => 'password123',
            'role' => 'user',
        ]);

        $this->actingAs($user)->getJson('/api/admin/users')->assertForbidden();
        $this->actingAs($user)->patchJson("/api/admin/users/{$user->id}/role", ['role' => 'admin'])->assertForbidden();
        $this->actingAs($user)->deleteJson("/api/admin/users/{$user->id}")->assertForbidden();
    }

    public function test_admin_can_list_users_update_role_and_delete_other_users(): void
    {
        $admin = User::create([
            'name' => 'Administrator',
            'email' => 'admin@nontonsantuy.id',
            'password' => 'admin12345',
            'role' => 'admin',
        ]);
        $member = User::create([
            'name' => 'Sobur',
            'email' => 'sobur@example.com',
            'password' => 'password123',
            'role' => 'user',
        ]);

        Movie::create([
            'user_id' => $member->id,
            'creator_name' => $member->name,
            'title' => 'Film Sobur',
            'genre' => 'Drama',
            'year' => 2026,
            'status' => 'published',
        ]);

        $list = $this->actingAs($admin)->getJson('/api/admin/users');
        $list->assertOk()->assertJsonCount(2);

        $memberRow = collect($list->json())->firstWhere('id', $member->id);
        $this->assertNotNull($memberRow);
        $this->assertSame(1, $memberRow['movies_count']);
        $this->assertSame('user', $memberRow['role']);

        // Admin cannot demote or delete themselves
        $this->actingAs($admin)
            ->patchJson("/api/admin/users/{$admin->id}/role", ['role' => 'user'])
            ->assertStatus(422);
        $this->actingAs($admin)
            ->deleteJson("/api/admin/users/{$admin->id}")
            ->assertStatus(422);

        // Admin can promote member to creator
        $this->actingAs($admin)
            ->patchJson("/api/admin/users/{$member->id}/role", ['role' => 'creator'])
            ->assertOk()
            ->assertJsonPath('user.role', 'creator');

        // Admin can delete member account
        $this->actingAs($admin)
            ->deleteJson("/api/admin/users/{$member->id}")
            ->assertOk();

        $this->assertDatabaseMissing('users', ['id' => $member->id]);
    }
}
