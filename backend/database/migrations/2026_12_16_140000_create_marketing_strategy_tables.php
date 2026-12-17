<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('marketing_strategies', function (Blueprint $table) {
            $table->id();
            $table->string('strategy_code', 32)->unique();
            $table->string('name');
            $table->text('target_audience')->nullable();
            $table->text('core_offer')->nullable();
            $table->string('primary_goal', 80)->default('Leads');
            $table->string('kpi_metric', 120)->nullable();
            $table->decimal('target_value', 12, 2)->default(0);
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->string('owner', 100)->default('Marketing');
            $table->string('status', 40)->default('Planned');
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('marketing_campaigns', function (Blueprint $table) {
            $table->id();
            $table->string('campaign_code', 32)->unique();
            $table->foreignId('strategy_id')->constrained('marketing_strategies')->cascadeOnDelete();
            $table->string('name');
            $table->text('objective')->nullable();
            $table->text('target_audience')->nullable();
            $table->text('offer_message')->nullable();
            $table->string('channel', 80)->default('LinkedIn');
            $table->string('funnel_stage', 60)->default('Awareness');
            $table->string('primary_kpi', 120)->nullable();
            $table->decimal('target_value', 12, 2)->default(0);
            $table->decimal('actual_result', 12, 2)->default(0);
            $table->decimal('budget', 14, 2)->default(0);
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->string('owner', 100)->default('Marketing');
            $table->string('status', 40)->default('Planned');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('marketing_tactics', function (Blueprint $table) {
            $table->id();
            $table->string('tactic_code', 32)->unique();
            $table->foreignId('campaign_id')->constrained('marketing_campaigns')->cascadeOnDelete();
            $table->string('title');
            $table->string('channel_format', 80)->nullable();
            $table->text('execution_details')->nullable();
            $table->string('owner', 100)->default('Marketing');
            $table->string('priority', 30)->default('Medium');
            $table->date('start_date')->nullable();
            $table->date('due_date')->nullable();
            $table->string('status', 40)->default('Not Started');
            $table->decimal('effort_hours', 8, 1)->default(0);
            $table->string('output_result')->nullable();
            $table->decimal('metric_value', 12, 2)->default(0);
            $table->string('next_step')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('marketing_tactics');
        Schema::dropIfExists('marketing_campaigns');
        Schema::dropIfExists('marketing_strategies');
    }
};
