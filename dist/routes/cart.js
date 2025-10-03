import { Router } from 'express';
import { db, runInTransaction } from '../db.js';
import { z } from 'zod';
const router = Router();
function getUserId(req) {
    return req.headers['x-user-id'] || 'demo-user';
}
router.get('/', (req, res) => {
    const userId = getUserId(req);
    const rows = db.prepare(`
    SELECT c.id, c.quantity, m.id as menu_item_id, m.name, m.price_cents
    FROM cart_items c JOIN menu_items m ON m.id = c.menu_item_id
    WHERE c.user_id = ?
  `).all(userId);
    const items = rows.map((r) => ({
        id: r.id,
        quantity: r.quantity,
        menuItemId: r.menu_item_id,
        name: r.name,
        priceCents: r.price_cents,
    }));
    const totalCents = items.reduce((s, it) => s + it.priceCents * it.quantity, 0);
    res.json({ items, totalCents });
});
const addSchema = z.object({ menuItemId: z.number(), quantity: z.number().int().min(1) });
router.post('/add', (req, res) => {
    const userId = getUserId(req);
    const parse = addSchema.safeParse(req.body);
    if (!parse.success)
        return res.status(400).json(parse.error.flatten());
    const { menuItemId, quantity } = parse.data;
    runInTransaction(() => {
        const existing = db.prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND menu_item_id = ?').get(userId, menuItemId);
        if (existing) {
            db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(existing.quantity + quantity, existing.id);
        }
        else {
            db.prepare('INSERT INTO cart_items (user_id, menu_item_id, quantity) VALUES (?, ?, ?)').run(userId, menuItemId, quantity);
        }
    });
    res.json({ ok: true });
});
const updateSchema = z.object({ id: z.number(), quantity: z.number().int().min(1) });
router.post('/update', (req, res) => {
    const userId = getUserId(req);
    const parse = updateSchema.safeParse(req.body);
    if (!parse.success)
        return res.status(400).json(parse.error.flatten());
    const { id, quantity } = parse.data;
    const row = db.prepare('SELECT id FROM cart_items WHERE id = ? AND user_id = ?').get(id, userId);
    if (!row)
        return res.status(404).json({ error: 'Item not found' });
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, id);
    res.json({ ok: true });
});
router.post('/clear', (req, res) => {
    const userId = getUserId(req);
    db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
    res.json({ ok: true });
});
export default router;
//# sourceMappingURL=cart.js.map