<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\GalleryItem;
use App\Models\MenuItem;
use App\Models\Order;
use Illuminate\Http\JsonResponse;

class StatsController extends Controller
{
    /**
     * Get dashboard statistics
     *
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        return response()->json([
            'messages_unread' => ContactMessage::where('is_read', false)->count(),
            'gallery_count' => GalleryItem::count(),
            'menu_items_count' => MenuItem::count(),
            'orders_today_revenue' => Order::whereDate('created_at', today())
                ->whereIn('status', ['completed', 'ready', 'preparing'])
                ->sum('total'),
            'recent_messages' => ContactMessage::latest()
                ->take(5)
                ->get(['id', 'name', 'subject', 'is_read', 'created_at'])
                ->map(function ($message) {
                    return [
                        'id' => $message->id,
                        'name' => $message->name,
                        'subject' => $message->subject,
                        'is_read' => $message->is_read,
                        'status' => $message->is_read ? 'read' : 'unread',
                        'created_at' => $message->created_at->toIso8601String(),
                    ];
                }),
        ]);
    }

    /**
     * Get notification statistics (optional endpoint for notifications dropdown)
     *
     * @return JsonResponse
     */
    public function notifications(): JsonResponse
    {
        $notifications = [];

        // Recent orders (last hour)
        $recentOrders = Order::where('created_at', '>=', now()->subHour())
            ->latest()
            ->take(5)
            ->get();

        foreach ($recentOrders as $order) {
            $notifications[] = [
                'id' => 'order_' . $order->id,
                'type' => 'order',
                'title' => 'New Order #' . $order->code,
                'message' => "Order from {$order->customer_name}",
                'time' => $order->created_at->diffForHumans(),
                'unread' => true,
                'created_at' => $order->created_at->toIso8601String(),
            ];
        }

        // Low stock alerts (if you have inventory tracking)
        // Only query if stock_quantity column exists
        if (\Schema::hasColumn('menu_items', 'stock_quantity')) {
            $lowStockItems = MenuItem::where('is_active', true)
                ->whereNotNull('stock_quantity')
                ->where('stock_quantity', '<', 10)
                ->take(3)
                ->get();

            foreach ($lowStockItems as $item) {
                $notifications[] = [
                    'id' => 'stock_' . $item->id,
                    'type' => 'alert',
                    'title' => 'Low Stock Alert',
                    'message' => "{$item->name} inventory is low",
                    'time' => now()->diffForHumans(),
                    'unread' => true,
                    'created_at' => now()->toIso8601String(),
                ];
            }
        }

        // Recent messages (unread)
        $unreadMessages = ContactMessage::where('is_read', false)
            ->latest()
            ->take(3)
            ->get();

        foreach ($unreadMessages as $message) {
            $notifications[] = [
                'id' => 'message_' . $message->id,
                'type' => 'message',
                'title' => 'New Message',
                'message' => "From {$message->name}: {$message->subject}",
                'time' => $message->created_at->diffForHumans(),
                'unread' => true,
                'created_at' => $message->created_at->toIso8601String(),
            ];
        }

        // Sort by created_at desc
        usort($notifications, function ($a, $b) {
            return strtotime($b['created_at']) - strtotime($a['created_at']);
        });

        return response()->json([
            'data' => array_slice($notifications, 0, 10),
            'unread_count' => count(array_filter($notifications, fn($n) => $n['unread'])),
        ]);
    }
}

