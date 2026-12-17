<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable([
    'main_panel_user_id',
    'name',
    'email',
    'phone',
    'role',
    'business_name',
    'avatar',
    'is_admin',
    'permissions',
    'password',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    public const DEFAULT_ADMIN_PERMISSIONS = [
        'manage_users',
        'approve_templates',
        'system_settings',
        'view_audit_logs',
    ];

    protected $attributes = [
        'is_admin' => false,
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_admin' => 'boolean',
            'permissions' => 'array',
        ];
    }

    /**
     * Sync admin flag & permissions when this user matches configured Root Admin IDs or Emails.
     */
    public function syncRootAdminAccess(): self
    {
        $rootIds = config('sso.root_admin_ids', []);
        $rootEmails = config('sso.root_admin_emails', []);

        $matchesId = $this->main_panel_user_id && in_array((string) $this->main_panel_user_id, $rootIds, true);
        $matchesEmail = $this->email && in_array(strtolower($this->email), $rootEmails, true);

        if ($matchesId || $matchesEmail) {
            $this->is_admin = true;
            $this->role = 'Root Admin';
            $this->permissions = $this->permissions ?: self::DEFAULT_ADMIN_PERMISSIONS;
            $this->save();
        }

        return $this;
    }

    public function hasPermission(string $permission): bool
    {
        if (! $this->is_admin) {
            return false;
        }

        return in_array($permission, $this->permissions ?? [], true);
    }
}
