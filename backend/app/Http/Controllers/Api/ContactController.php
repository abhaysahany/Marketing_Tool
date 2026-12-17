<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\ContactList;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function lists(Request $request): JsonResponse
    {
        $query = ContactList::withCount('contacts')->latest('id');
        if (! $request->user()->is_admin) {
            $query->where('user_id', $request->user()->id);
        }

        return response()->json(['lists' => $query->get()]);
    }

    public function storeList(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:140'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $list = ContactList::create([
            'user_id' => $request->user()->id,
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
        ]);

        return response()->json(['list' => $list], 201);
    }

    public function destroyList(Request $request, ContactList $contactList): JsonResponse
    {
        if (! $request->user()->is_admin && $contactList->user_id !== $request->user()->id) {
            abort(403, 'Forbidden.');
        }
        $contactList->delete();

        return response()->json(['message' => 'Contact list deleted.']);
    }

    public function index(Request $request): JsonResponse
    {
        $query = Contact::with(['list:id,name', 'user:id,name'])->latest('id');

        if ($request->user()->is_admin) {
            if ($request->filled('user_id')) {
                $query->where('user_id', $request->integer('user_id'));
            }
        } else {
            $query->where('user_id', $request->user()->id);
        }

        if ($request->filled('contact_list_id')) {
            $query->where('contact_list_id', $request->integer('contact_list_id'));
        }

        if ($request->filled('search')) {
            $s = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', $s)
                    ->orWhere('phone', 'like', $s)
                    ->orWhere('email', 'like', $s)
                    ->orWhere('company_name', 'like', $s);
            });
        }

        return response()->json(['contacts' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'contact_list_id' => ['nullable', 'exists:contact_lists,id'],
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:150'],
            'company_name' => ['nullable', 'string', 'max:160'],
            'notes' => ['nullable', 'string'],
        ]);

        $validated['user_id'] = $request->user()->id;
        $contact = Contact::create($validated)->load(['list:id,name', 'user:id,name']);

        return response()->json(['contact' => $contact], 201);
    }

    public function bulkImport(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'contact_list_id' => ['nullable', 'exists:contact_lists,id'],
            'contacts' => ['required', 'array', 'min:1', 'max:500'],
            'contacts.*.name' => ['required', 'string', 'max:150'],
            'contacts.*.phone' => ['required', 'string', 'max:40'],
            'contacts.*.email' => ['nullable', 'string', 'max:150'],
            'contacts.*.company_name' => ['nullable', 'string', 'max:160'],
        ]);

        $created = 0;
        foreach ($validated['contacts'] as $row) {
            Contact::create([
                'user_id' => $request->user()->id,
                'contact_list_id' => $validated['contact_list_id'] ?? null,
                'name' => $row['name'],
                'phone' => $row['phone'],
                'email' => $row['email'] ?? null,
                'company_name' => $row['company_name'] ?? null,
            ]);
            $created++;
        }

        return response()->json(['created' => $created], 201);
    }

    public function update(Request $request, Contact $contact): JsonResponse
    {
        $this->authorizeContact($request, $contact);

        $validated = $request->validate([
            'contact_list_id' => ['nullable', 'exists:contact_lists,id'],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'phone' => ['sometimes', 'required', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:150'],
            'company_name' => ['nullable', 'string', 'max:160'],
            'notes' => ['nullable', 'string'],
        ]);

        $contact->update($validated);

        return response()->json(['contact' => $contact->load(['list:id,name', 'user:id,name'])]);
    }

    public function markMessaged(Request $request, Contact $contact): JsonResponse
    {
        $this->authorizeContact($request, $contact);
        $contact->update(['last_messaged_at' => now()]);

        return response()->json(['contact' => $contact]);
    }

    public function destroy(Request $request, Contact $contact): JsonResponse
    {
        $this->authorizeContact($request, $contact);
        $contact->delete();

        return response()->json(['message' => 'Contact deleted.']);
    }

    private function authorizeContact(Request $request, Contact $contact): void
    {
        if (! $request->user()->is_admin && $contact->user_id !== $request->user()->id) {
            abort(403, 'You can only manage your own contacts.');
        }
    }
}
