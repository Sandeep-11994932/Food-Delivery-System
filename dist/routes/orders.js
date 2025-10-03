import { Router } from 'express';
import { db, runInTransaction } from '../db.js';
import { z } from 'zod';
const router = Router();
function getUserId(req) {
    return req.headers['x-user-id'] || 'demo-user';
}
router.get('/', (req, res) => {
    const userId = getUserId(req);
    const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId);
    const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    const full = orders.map((o) => ({
        ...o,
        items: itemsStmt.all(o.id),
    }));
    res.json(full);
});
const checkoutSchema = z.object({ address: z.string().min(1), notes: z.string().optional() });
router.post('/checkout', (req, res) => {
    const userId = getUserId(req);
    const parse = checkoutSchema.safeParse(req.body);
    if (!parse.success)
        return res.status(400).json(parse.error.flatten());
    const { address, notes } = parse.data;
    const cart = db.prepare(`
    SELECT c.menu_item_id, c.quantity, m.price_cents
    FROM cart_items c JOIN menu_items m ON m.id = c.menu_item_id
    WHERE c.user_id = ?
  `).all(userId);
    if (cart.length === 0)
        return res.status(400).json({ error: 'Cart empty' });
    const totalCents = cart.reduce((s, it) => s + it.price_cents * it.quantity, 0);
    const orderId = runInTransaction(() => {
        const r = db.prepare('INSERT INTO orders (user_id, status, created_at, total_cents, address, notes) VALUES (?, ?, ?, ?, ?, ?)')
            .run(userId, 'paid', new Date().toISOString(), totalCents, address, notes ?? null);
        const newId = r.lastInsertRowid;
        const insertItem = db.prepare('INSERT INTO order_items (order_id, menu_item_id, quantity, price_cents_at_purchase) VALUES (?, ?, ?, ?)');
        for (const it of cart) {
            insertItem.run(newId, it.menu_item_id, it.quantity, it.price_cents);
        }
        db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
        return newId;
    });
    res.json({ ok: true, orderId });
});
export default router;
//# sourceMappingURL=orders.js.map