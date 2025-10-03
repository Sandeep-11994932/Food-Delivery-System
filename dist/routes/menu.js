import { Router } from 'express';
import { db } from '../db.js';
const router = Router();
router.get('/', (_req, res) => {
    const rows = db.prepare('SELECT * FROM menu_items').all();
    res.json(rows.map((m) => ({
        id: m.id,
        restaurantId: m.restaurant_id,
        name: m.name,
        description: m.description,
        priceCents: m.price_cents,
        imageUrl: m.image_url,
        category: m.category,
    })));
});
router.get('/by-restaurant/:restaurantId', (req, res) => {
    const restaurantId = Number(req.params.restaurantId);
    const rows = db.prepare('SELECT * FROM menu_items WHERE restaurant_id = ?').all(restaurantId);
    res.json(rows.map((m) => ({
        id: m.id,
        restaurantId: m.restaurant_id,
        name: m.name,
        description: m.description,
        priceCents: m.price_cents,
        imageUrl: m.image_url,
        category: m.category,
    })));
});
export default router;
//# sourceMappingURL=menu.js.map