<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mt_contents', function (Blueprint $table) {
            $table->string('approval_status', 30)->default('approved')->after('default_caption'); // pending | approved | rejected
            $table->foreignId('submitted_by')->nullable()->after('created_by')->constrained('users')->nullOnDelete();
            $table->string('rejection_reason', 255)->nullable()->after('approval_status');
        });
    }

    public function down(): void
    {
        Schema::table('mt_contents', function (Blueprint $table) {
            $table->dropConstrainedForeignId('submitted_by');
            $table->dropColumn(['approval_status', 'rejection_reason']);
        });
    }
};
