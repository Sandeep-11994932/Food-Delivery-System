export interface Restaurant {
    id: number;
    name: string;
    description: string | null;
    imageUrl: string | null;
    rating: number | null;
    deliveryFee: number | null;
    ETAminutes: number | null;
}
export interface MenuItem {
    id: number;
    restaurantId: number;
    name: string;
    description: string | null;
    priceCents: number;
    imageUrl: string | null;
    category: string | null;
}
export interface CartItem {
    id: number;
    userId: string;
    menuItemId: number;
    quantity: number;
}
export interface OrderItem {
    id: number;
    orderId: number;
    menuItemId: number;
    quantity: number;
    priceCentsAtPurchase: number;
}
export interface Order {
    id: number;
    userId: string;
    status: 'pending' | 'paid' | 'preparing' | 'delivering' | 'completed' | 'cancelled';
    createdAt: string;
    totalCents: number;
    address: string | null;
    notes: string | null;
}
export interface Paginated<T> {
    items: T[];
    total: number;
}
//# sourceMappingURL=types.d.ts.map