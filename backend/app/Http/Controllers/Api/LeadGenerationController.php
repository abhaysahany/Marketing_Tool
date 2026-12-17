<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\LeadDailyTracker;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeadGenerationController extends Controller
{
    private const LISTS = [
        'lead_statuses' => [
            'New', 'Contacted', 'Follow-up Due', 'Responded', 'Qualified',
            'Meeting Scheduled', 'Proposal Sent', 'Negotiation', 'Won', 'Lost', 'Nurture',
        ],
        'lead_types' => [
            'Direct Client', 'Agency / White-label Partner', 'WhatsApp Inquiry',
            'Social Media Lead', 'Inbound Lead', 'Enterprise / Corporate', 'Referral Partner',
        ],
        'industries' => [
            'Healthcare', 'SaaS / Startup', 'IT / Software Agency',
            'E-Commerce & Retail', 'EdTech / Education', 'FinTech / Banking & Finance',
            'Real Estate & Construction', 'Manufacturing & Logistics',
            'Hospitality & Travel', 'Media & Entertainment',
            'Professional Services', 'Other',
        ],
        'source_types' => [
            'LinkedIn', 'WhatsApp', 'Facebook', 'Instagram',
            'Google Search / Maps', 'Google Ads', 'Meta Ads',
            'Cold Email', 'Cold Call', 'IndiaMART', 'Justdial',
            'YouTube', 'Referral', 'Website Inbound', 'Other',
        ],
        'activity_types' => [
            'Email', 'LinkedIn Connection', 'LinkedIn Message',
            'Phone Call', 'WhatsApp', 'Meeting', 'Proposal', 'Other',
        ],
        'outcomes' => [
            'No Reply', 'Replied', 'Interested', 'Not Interested',
            'Meeting Booked', 'Follow-up Required', 'Proposal Requested', 'Won', 'Lost',
        ],
    ];

    public function dashboard(Request $request): JsonResponse
    {
        $baseQuery = Lead::query();
        $this->applyVisibilityScope($baseQuery, $request);

        $leads = (clone $baseQuery)->get();
        $today = now()->toDateString();

        $openLeads = $leads->whereNotIn('lead_status', ['Won', 'Lost']);
        $followUpsDue = $openLeads->filter(
            fn (Lead $l) => $l->next_follow_up_date && $l->next_follow_up_date->toDateString() <= $today
        );
        $wonLeads = $leads->where('lead_status', 'Won');

        $byStatus = collect(self::LISTS['lead_statuses'])->map(fn ($status) => [
            'label' => $status,
            'count' => $leads->where('lead_status', $status)->count(),
        ]);

        $bySource = collect(self::LISTS['source_types'])->map(fn ($source) => [
            'label' => $source,
            'count' => $leads->where('source_type', $source)->count(),
        ]);

        return response()->json([
            'summary' => [
                'total_leads' => $leads->count(),
                'open_leads' => $openLeads->count(),
                'follow_ups_due' => $followUpsDue->count(),
                'deals_won' => $wonLeads->count(),
                'pipeline_value' => (float) $openLeads->sum('estimated_deal_value'),
                'won_value' => (float) $wonLeads->sum('estimated_deal_value'),
            ],
            'by_status' => $byStatus,
            'by_source' => $bySource,
            'lists' => self::LISTS,
            'users' => $request->user()->is_admin
                ? User::select('id', 'name', 'email')->orderBy('name')->get()
                : [],
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $query = Lead::with('user:id,name,email')
            ->withCount('activities')
            ->latest('id');

        $this->applyVisibilityScope($query, $request);

        if ($request->filled('status')) {
            $query->where('lead_status', $request->string('status'));
        }
        if ($request->filled('source')) {
            $query->where('source_type', $request->string('source'));
        }
        if ($request->filled('search')) {
            $s = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($s) {
                $q->where('company_name', 'like', $s)
                    ->orWhere('contact_name', 'like', $s)
                    ->orWhere('email', 'like', $s)
                    ->orWhere('lead_code', 'like', $s);
            });
        }

        return response()->json(['leads' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date_added' => ['nullable', 'date'],
            'company_name' => ['required', 'string', 'max:255'],
            'country' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'lead_type' => ['nullable', 'string', 'max:80'],
            'industry' => ['nullable', 'string', 'max:100'],
            'contact_name' => ['nullable', 'string', 'max:150'],
            'email' => ['nullable', 'email', 'max:150'],
            'mobile_whatsapp' => ['nullable', 'string', 'max:50'],
            'estimated_deal_value' => ['nullable', 'numeric', 'min:0'],
            'source_type' => ['nullable', 'string', 'max:80'],
            'lead_status' => ['required', 'string', 'max:60'],
            'next_follow_up_date' => ['nullable', 'date'],
        ]);

        $validated['user_id'] = $request->user()->id;
        $validated['date_added'] = $validated['date_added'] ?? now()->toDateString();
        $validated['estimated_deal_value'] = $validated['estimated_deal_value'] ?? 0;
        $validated['lead_code'] = $this->nextCode(Lead::class, 'lead_code', 'LL', 4);

        $lead = Lead::create($validated)->load('user:id,name,email');

        return response()->json(['lead' => $lead], 201);
    }

    public function update(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLead($request, $lead);

        $validated = $request->validate([
            'date_added' => ['sometimes', 'date'],
            'company_name' => ['sometimes', 'required', 'string', 'max:255'],
            'country' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'lead_type' => ['nullable', 'string', 'max:80'],
            'industry' => ['nullable', 'string', 'max:100'],
            'contact_name' => ['nullable', 'string', 'max:150'],
            'email' => ['nullable', 'email', 'max:150'],
            'mobile_whatsapp' => ['nullable', 'string', 'max:50'],
            'estimated_deal_value' => ['nullable', 'numeric', 'min:0'],
            'source_type' => ['nullable', 'string', 'max:80'],
            'lead_status' => ['sometimes', 'required', 'string', 'max:60'],
            'next_follow_up_date' => ['nullable', 'date'],
        ]);

        $lead->update($validated);

        return response()->json(['lead' => $lead->load('user:id,name,email')]);
    }

    public function destroy(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLead($request, $lead);
        $lead->delete();

        return response()->json(['message' => 'Lead deleted.']);
    }

    public function activities(Request $request): JsonResponse
    {
        $query = LeadActivity::with(['lead:id,lead_code,company_name', 'user:id,name'])
            ->latest('id');

        $this->applyVisibilityScope($query, $request);

        if ($request->filled('lead_id')) {
            $query->where('lead_id', $request->integer('lead_id'));
        }

        return response()->json(['activities' => $query->get()]);
    }

    public function storeActivity(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'lead_id' => ['required', 'exists:leads,id'],
            'activity_date' => ['nullable', 'date'],
            'activity_type' => ['required', 'string', 'max:80'],
            'notes' => ['nullable', 'string'],
            'outcome' => ['nullable', 'string', 'max:80'],
            'next_follow_up_date' => ['nullable', 'date'],
        ]);

        $lead = Lead::findOrFail($validated['lead_id']);
        $this->authorizeLead($request, $lead);

        $validated['user_id'] = $request->user()->id;
        $validated['activity_date'] = $validated['activity_date'] ?? now()->toDateString();
        $validated['activity_code'] = $this->nextCode(LeadActivity::class, 'activity_code', 'ACT', 4);

        $activity = LeadActivity::create($validated)
            ->load(['lead:id,lead_code,company_name', 'user:id,name']);

        // Auto-sync follow-up date and Won/Lost outcome onto the lead
        $leadUpdates = [];
        if (! empty($validated['next_follow_up_date'])) {
            $leadUpdates['next_follow_up_date'] = $validated['next_follow_up_date'];
        }
        if (in_array($validated['outcome'] ?? '', ['Won', 'Lost'], true)) {
            $leadUpdates['lead_status'] = $validated['outcome'];
        }
        if (! empty($leadUpdates)) {
            $lead->update($leadUpdates);
        }

        return response()->json(['activity' => $activity], 201);
    }

    public function trackers(Request $request): JsonResponse
    {
        $query = LeadDailyTracker::with('user:id,name')
            ->latest('track_date')
            ->latest('id');

        $this->applyVisibilityScope($query, $request);

        return response()->json(['trackers' => $query->get()]);
    }

    public function storeTracker(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'track_date' => ['nullable', 'date'],
            'team_member' => ['nullable', 'string', 'max:120'],
            'new_leads' => ['nullable', 'integer', 'min:0'],
            'calls_made' => ['nullable', 'integer', 'min:0'],
            'emails_messages' => ['nullable', 'integer', 'min:0'],
            'follow_ups' => ['nullable', 'integer', 'min:0'],
            'meetings' => ['nullable', 'integer', 'min:0'],
            'deals_won' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        $validated['user_id'] = $request->user()->id;
        $validated['track_date'] = $validated['track_date'] ?? now()->toDateString();
        $validated['team_member'] = $validated['team_member'] ?: $request->user()->name;

        foreach (['new_leads', 'calls_made', 'emails_messages', 'follow_ups', 'meetings', 'deals_won'] as $field) {
            $validated[$field] = $validated[$field] ?? 0;
        }

        $tracker = LeadDailyTracker::create($validated)->load('user:id,name');

        return response()->json(['tracker' => $tracker], 201);
    }

    private function applyVisibilityScope($query, Request $request): void
    {
        $user = $request->user();
        if ($user->is_admin) {
            if ($request->filled('user_id')) {
                $query->where('user_id', $request->integer('user_id'));
            }
            return;
        }

        $query->where('user_id', $user->id);
    }

    private function authorizeLead(Request $request, Lead $lead): void
    {
        $user = $request->user();
        if (! $user->is_admin && $lead->user_id !== $user->id) {
            abort(403, 'You can only access your own leads.');
        }
    }

    private function nextCode(string $modelClass, string $column, string $prefix, int $pad): string
    {
        $count = $modelClass::count() + 1;
        do {
            $candidate = sprintf('%s-%0'.$pad.'d', $prefix, $count);
            $exists = $modelClass::where($column, $candidate)->exists();
            $count++;
        } while ($exists);

        return $candidate;
    }
}
