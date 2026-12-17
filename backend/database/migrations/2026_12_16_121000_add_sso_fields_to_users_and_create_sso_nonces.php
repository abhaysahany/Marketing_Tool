<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('main_panel_user_id')->nullable()->index()->after('id');
            $table->string('phone', 30)->nullable()->after('email');
            $table->string('role', 80)->nullable()->default('Marketer')->after('phone');
            $table->string('business_name', 150)->nullable()->after('role');
            $table->string('avatar')->nullable()->after('business_name');
        });

        Schema::create('sso_nonces', function (Blueprint $table) {
            $table->id();
            $table->string('nonce', 128)->unique();
            $table->timestamp('expires_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sso_nonces');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'main_panel_user_id',
                'phone',
                'role',
                'business_name',
                'avatar',
            ]);
        });
    }
};
