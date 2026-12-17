<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('lead_code', 32)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->date('date_added');
            $table->string('company_name');
            $table->string('country', 100)->nullable();
            $table->string('state', 100)->nullable();
            $table->string('city', 100)->nullable();
            $table->string('lead_type', 80)->nullable();
            $table->string('industry', 100)->nullable();
            $table->string('contact_name', 150)->nullable();
            $table->string('email', 150)->nullable();
            $table->string('mobile_whatsapp', 50)->nullable();
            $table->decimal('estimated_deal_value', 12, 2)->default(0);
            $table->string('source_type', 80)->nullable();
            $table->string('lead_status', 60)->default('New');
            $table->date('next_follow_up_date')->nullable();
            $table->timestamps();
        });

        Schema::create('lead_activities', function (Blueprint $table) {
            $table->id();
            $table->string('activity_code', 32)->unique();
            $table->foreignId('lead_id')->constrained('leads')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->date('activity_date');
            $table->string('activity_type', 80);
            $table->text('notes')->nullable();
            $table->string('outcome', 80)->nullable();
            $table->date('next_follow_up_date')->nullable();
            $table->timestamps();
        });

        Schema::create('lead_daily_trackers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->date('track_date');
            $table->string('team_member', 120);
            $table->unsignedInteger('new_leads')->default(0);
            $table->unsignedInteger('calls_made')->default(0);
            $table->unsignedInteger('emails_messages')->default(0);
            $table->unsignedInteger('follow_ups')->default(0);
            $table->unsignedInteger('meetings')->default(0);
            $table->unsignedInteger('deals_won')->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_daily_trackers');
        Schema::dropIfExists('lead_activities');
        Schema::dropIfExists('leads');
    }
};
