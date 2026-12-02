<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PublicApi\StoreOrderRequest;
use App\Http\Requests\PublicApi\StoreContactRequest;
use App\Http\Requests\PublicApi\StoreCustomerFeedbackRequest;
use Illuminate\Http\Request;
use App\Http\Resources\GalleryItemResource;
use App\Http\Resources\MenuItemResource;
use App\Http\Resources\MenuCategoryResource;
use App\Http\Resources\SpecialtyResource;
use App\Http\Resources\SettingResource;
use App\Models\ContactMessage;
use App\Models\CustomerFeedback;
use App\Models\Customer;
use App\Models\Event;
use App\Models\MenuCategory;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Setting;
use App\Models\Specialty;
use App\Models\GalleryItem;
use App\Models\SourcingRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\SourcingRequestResource;
use App\Services\MediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;
use App\Support\PhoneNormalizer;

class PublicController extends Controller
{
    /**
     * Get menu categories with nested items.
     *
     * @return AnonymousResourceCollection
     */
    public function menuCategories()
    {
        // Reduced cache time to 60 seconds for real-time updates
        // Cache will be cleared automatically when menu items/categories are updated
        $categories = Cache::remember('public.menu_categories', 60, function () {
            return MenuCategory::where('is_active', true)
                ->with(['activeMenuItems' => function ($query) {
                    $query->where('is_active', true)->with('image')->orderBy('order');
                }])
                ->orderBy('order')
                ->get();
        });

        return MenuCategoryResource::collection($categories);
    }

    /**
     * Get menu items.
     *
     * @return AnonymousResourceCollection
     */
    public function menuItems()
    {
        $query = MenuItem::with(['category', 'image'])
            ->where('is_active', true);

        if (request()->has('category_id')) {
            $query->where('category_id', request('category_id'));
        }

        if (request()->has('is_special')) {
            $query->where('is_special', request('is_special') == '1' || request('is_special') === true);
        }

        $items = $query->orderBy('order')->get();

        return MenuItemResource::collection($items);
    }

    /**
     * Get specialties.
     *
     * @return AnonymousResourceCollection
     */
    public function specialties()
    {
        $specialties = Cache::remember('public.specialties', 3600, function () {
            return Specialty::where('is_active', true)
                ->with('image')
                ->orderBy('order')
                ->get();
        });

        return SpecialtyResource::collection($specialties);
    }

    /**
     * Get gallery items.
     *
     * @return AnonymousResourceCollection
     */
    public function gallery()
    {
        $gallery = Cache::remember('public.gallery', 3600, function () {
            return GalleryItem::where('is_active', true)
                ->with('image')
                ->orderBy('order')
                ->get();
        });

        return GalleryItemResource::collection($gallery);
    }

    /**
     * Store contact message.
     *
     * @param StoreContactRequest $request
     * @return JsonResponse
     */
    public function contact(StoreContactRequest $request)
    {
        // Rate limiting: 5 messages per hour per IP
        $key = 'contact:' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            return response()->json([
                'success' => false,
                'message' => 'Too many contact requests. Please try again later.',
            ], 429);
        }

        RateLimiter::hit($key, 3600); // 1 hour

        $validated = $request->validated();
        $message = ContactMessage::create($validated);

        $rawPhone = $validated['phone'] ?? null;
        if (is_string($rawPhone) && trim($rawPhone) !== '') {
            $phone = PhoneNormalizer::normalize($rawPhone);
            $customer = Customer::withTrashed()->where('phone', $phone)->first();
            if ($customer === null) {
                Customer::create([
                    'phone' => $phone,
                    'name' => $validated['name'] ?? null,
                ]);
            } else {
                if ($customer->trashed()) {
                    $customer->restore();
                }
                if (! empty($validated['name']) && empty($customer->name)) {
                    $customer->update(['name' => $validated['name']]);
                }
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Thank you for your message. We will get back to you soon.',
            'data' => [
                'id' => $message->id,
            ],
        ], 201);
    }

    /**
     * Store customer feedback (public).
     */
    public function customerFeedback(StoreCustomerFeedbackRequest $request): JsonResponse
    {
        $key = 'customer_feedback:'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            return response()->json([
                'success' => false,
                'message' => 'Too many feedback submissions. Please try again later.',
            ], 429);
        }

        RateLimiter::hit($key, 3600);

        $validated = $request->validated();
        $phone = PhoneNormalizer::normalize($validated['contact_number']);
        $validated['contact_number'] = $phone;

        $feedback = CustomerFeedback::create($validated);

        $customer = Customer::withTrashed()->where('phone', $phone)->first();
        if ($customer === null) {
            Customer::create([
                'phone' => $phone,
                'name' => null,
            ]);
        } elseif ($customer->trashed()) {
            $customer->restore();
        }

        return response()->json([
            'success' => true,
            'message' => 'Thank you for your feedback. We appreciate you taking the time to help us improve.',
            'data' => [
                'id' => $feedback->id,
            ],
        ], 201);
    }

    /**
     * Store public order.
     *
     * @param StoreOrderRequest $request
     * @return JsonResponse
     */
    public function order(StoreOrderRequest $request)
    {
        // Rate limiting: 10 orders per hour per IP
        $key = 'order:' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 10)) {
            return response()->json([
                'success' => false,
                'message' => 'Too many order requests. Please try again later.',
            ], 429);
        }

        RateLimiter::hit($key, 3600); // 1 hour

        $validated = $request->validated();
        $items = $validated['items'];
        $sourcingRequests = $validated['sourcing_requests'] ?? [];
        unset($validated['items'], $validated['sourcing_requests']);

        // Create or update customer from order (same rules as feedback / contact)
        $phone = PhoneNormalizer::normalize($validated['phone']);
        $validated['phone'] = $phone;

        $customer = Customer::withTrashed()->where('phone', $phone)->first();
        if ($customer === null) {
            Customer::create([
                'phone' => $phone,
                'name' => $validated['customer_name'] ?? null,
            ]);
        } else {
            if ($customer->trashed()) {
                $customer->restore();
            }
            if (! empty($validated['customer_name']) && empty($customer->name)) {
                $customer->update(['name' => $validated['customer_name']]);
            }
        }

        $order = Order::create($validated);

        foreach ($items as $item) {
            OrderItem::create([
                'order_id' => $order->id,
                'menu_item_id' => $item['menu_item_id'] ?? null,
                'name' => $item['name'],
                'qty' => $item['qty'],
                'unit_price' => $item['unit_price'],
            ]);
        }

        $createdSourcing = [];
        foreach ($sourcingRequests as $sourcing) {
            $createdSourcing[] = SourcingRequest::create([
                'customer_name' => $validated['customer_name'],
                'phone' => $phone,
                'item_name' => $sourcing['item_name'],
                'quantity' => $sourcing['quantity'] ?? null,
                'unit' => $sourcing['unit'] ?? null,
                'notes' => $sourcing['notes'] ?? null,
                'image_id' => $sourcing['image_id'] ?? null,
                'status' => 'pending',
                'order_id' => $order->id,
            ]);
        }

        $order->refresh();
        $order->load('items');

        return response()->json([
            'success' => true,
            'message' => 'Order placed successfully.',
            'data' => [
                'code' => $order->code,
                'order' => [
                    'id' => $order->id,
                    'code' => $order->code,
                    'status' => $order->status,
                    'total' => (float) $order->total,
                    'delivery_address' => $order->delivery_address,
                ],
                'sourcing_requests' => SourcingRequestResource::collection(
                    collect($createdSourcing)
                ),
            ],
        ], 201);
    }

    /**
     * Get public settings (read-only).
     *
     * @return JsonResponse
     */
    public function settings()
    {
        $settings = Cache::remember('public.settings', 3600, function () {
            return Setting::whereIn('group', ['site', 'seo', 'social'])
                ->get()
                ->groupBy('group');
        });

        $grouped = $settings->map(function ($group) {
            return SettingResource::collection($group);
        });

        return response()->json([
            'success' => true,
            'data' => $grouped,
        ]);
    }

    /**
     * Get the most recent active event.
     *
     * @return JsonResponse
     */
    public function latestEvent()
    {
        $event = Cache::remember('public.latest_event', 1800, function () {
            return Event::where('is_active', true)
                ->whereIn('status', ['upcoming', 'ongoing'])
                ->where('event_date', '>=', now())
                ->with('image')
                ->orderBy('event_date', 'asc')
                ->first();
        });

        if (!$event) {
            return response()->json([
                'success' => false,
                'message' => 'No active events found.',
            ], 404);
        }

        // Get full image URL
        $imageUrl = null;
        if ($event->image) {
            // Use the Media model's url accessor for full URL
            $imageUrl = $event->image->url;
            // If the URL doesn't start with http, prepend the app URL
            if (!str_starts_with($imageUrl, 'http')) {
                $imageUrl = url($imageUrl);
            }
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $event->id,
                'title' => $event->title,
                'presenter' => $event->presenter,
                'description' => $event->description,
                'activity' => $event->activity,
                'location' => $event->location,
                'event_date' => $event->event_date->toIso8601String(),
                'status' => $event->status,
                'image' => $event->image ? [
                    'id' => $event->image->id,
                    'url' => $imageUrl,
                    'alt' => $event->image->alt,
                ] : null,
            ],
        ]);
    }

    /**
     * Get all active events.
     *
     * @return JsonResponse
     */
    public function activeEvents()
    {
        $events = Cache::remember('public.active_events', 1800, function () {
            return Event::where('is_active', true)
                ->whereIn('status', ['upcoming', 'ongoing'])
                ->where('event_date', '>=', now())
                ->with('image')
                ->orderBy('event_date', 'asc')
                ->get();
        });

        if ($events->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'No active events found.',
                'data' => [],
            ], 404);
        }

        $eventsData = $events->map(function ($event) {
            // Get full image URL
            $imageUrl = null;
            if ($event->image) {
                $imageUrl = $event->image->url;
                if (!str_starts_with($imageUrl, 'http')) {
                    $imageUrl = url($imageUrl);
                }
            }

            return [
                'id' => $event->id,
                'title' => $event->title,
                'presenter' => $event->presenter,
                'description' => $event->description,
                'activity' => $event->activity,
                'location' => $event->location,
                'event_date' => $event->event_date->toIso8601String(),
                'status' => $event->status,
                'image' => $event->image ? [
                    'id' => $event->image->id,
                    'url' => $imageUrl,
                    'alt' => $event->image->alt,
                ] : null,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $eventsData,
        ]);
    }

    /**
     * Subscribe phone number (save to customers table).
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function subscribe(Request $request)
    {
        // Rate limiting: 3 subscriptions per hour per IP
        $key = 'subscribe:' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 3)) {
            return response()->json([
                'success' => false,
                'message' => 'Too many subscription requests. Please try again later.',
            ], 429);
        }

        $validated = $request->validate([
            'phone' => 'required|string|max:20',
            'name' => 'nullable|string|max:255',
        ]);

        $phone = PhoneNormalizer::normalize($validated['phone']);

        // Check if customer already exists
        $customer = Customer::where('phone', $phone)->first();

        if ($customer) {
            return response()->json([
                'success' => true,
                'message' => 'You have already submitted your phone number. Thank you for your continued support!',
                'already_subscribed' => true,
                'data' => [
                    'id' => $customer->id,
                    'subscribed' => true,
                ],
            ], 200); // Return 200 instead of creating new, but with already_subscribed flag
        }

        // Create new customer
        $customer = Customer::create([
            'phone' => $phone,
            'name' => $validated['name'] ?? null,
        ]);

        RateLimiter::hit($key, 3600); // 1 hour

        return response()->json([
            'success' => true,
            'message' => 'Thank you for subscribing! You will receive exclusive deals and offers.',
            'data' => [
                'id' => $customer->id,
                'subscribed' => true,
            ],
        ], 201);
    }

    /**
     * Public image upload for sourcing requests (rate-limited).
     */
    public function uploadMedia(Request $request, MediaService $mediaService): JsonResponse
    {
        $key = 'public_media:' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 20)) {
            return response()->json([
                'success' => false,
                'message' => 'Too many uploads. Please try again later.',
            ], 429);
        }

        $request->validate([
            'file' => 'required|file|image|max:5120|mimes:jpeg,jpg,png,webp,gif',
            'title' => 'nullable|string|max:255',
            'alt' => 'nullable|string|max:255',
        ]);

        RateLimiter::hit($key, 3600);

        $media = $mediaService->store(
            $request->file('file'),
            $request->input('title'),
            $request->input('alt')
        );

        return response()->json([
            'success' => true,
            'message' => 'Image uploaded successfully.',
            'data' => new MediaResource($media),
        ], 201);
    }

    /**
     * Create standalone sourcing request(s).
     */
    public function storeSourcingRequests(Request $request): JsonResponse
    {
        $key = 'sourcing:' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 15)) {
            return response()->json([
                'success' => false,
                'message' => 'Too many sourcing requests. Please try again later.',
            ], 429);
        }

        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'order_id' => 'nullable|exists:orders,id',
            'requests' => 'required|array|min:1',
            'requests.*.item_name' => 'required|string|max:255',
            'requests.*.quantity' => 'nullable|string|max:100',
            'requests.*.unit' => 'nullable|string|max:100',
            'requests.*.notes' => 'nullable|string|max:1000',
            'requests.*.image_id' => 'nullable|exists:media,id',
        ]);

        RateLimiter::hit($key, 3600);

        $phone = PhoneNormalizer::normalize($validated['phone']);

        $customer = Customer::withTrashed()->where('phone', $phone)->first();
        if ($customer === null) {
            Customer::create([
                'phone' => $phone,
                'name' => $validated['customer_name'],
            ]);
        } elseif ($customer->trashed()) {
            $customer->restore();
        }

        $created = [];
        foreach ($validated['requests'] as $item) {
            $created[] = SourcingRequest::create([
                'customer_name' => $validated['customer_name'],
                'phone' => $phone,
                'item_name' => $item['item_name'],
                'quantity' => $item['quantity'] ?? null,
                'unit' => $item['unit'] ?? null,
                'notes' => $item['notes'] ?? null,
                'image_id' => $item['image_id'] ?? null,
                'status' => 'pending',
                'order_id' => $validated['order_id'] ?? null,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Sourcing request submitted successfully.',
            'data' => SourcingRequestResource::collection(collect($created)),
        ], 201);
    }

}

