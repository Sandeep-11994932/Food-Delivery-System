import 'dotenv/config';
import { db } from './db.js';
function migrate() {
    db.exec(`
    CREATE TABLE IF NOT EXISTS restaurants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      image_url TEXT,
      rating REAL,
      delivery_fee INTEGER,
      eta_minutes INTEGER
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT,
      price_cents INTEGER NOT NULL,
      image_url TEXT,
      category TEXT
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      menu_item_id INTEGER NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL CHECK (quantity > 0)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      total_cents INTEGER NOT NULL,
      address TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id INTEGER NOT NULL REFERENCES menu_items(id),
      quantity INTEGER NOT NULL,
      price_cents_at_purchase INTEGER NOT NULL
    );
  `);
    const restaurantCount = db.prepare('SELECT COUNT(*) as c FROM restaurants').get();
    if (restaurantCount.c === 0) {
        const insertRestaurant = db.prepare(`
      INSERT INTO restaurants (name, description, image_url, rating, delivery_fee, eta_minutes)
      VALUES (@name, @description, @image_url, @rating, @delivery_fee, @eta_minutes)
    `);
        const insertMenu = db.prepare(`
      INSERT INTO menu_items (restaurant_id, name, description, price_cents, image_url, category)
      VALUES (@restaurant_id, @name, @description, @price_cents, @image_url, @category)
    `);
        const r1 = insertRestaurant.run({
            name: 'Sushi Place',
            description: 'Fresh sushi and sashimi',
            image_url: '/images/sushi.jpg',
            rating: 4.7,
            delivery_fee: 299,
            eta_minutes: 30
        });
        const r1Id = r1.lastInsertRowid;
        insertMenu.run({ restaurant_id: r1Id, name: 'Salmon Nigiri', description: '2 pieces', price_cents: 700, image_url: null, category: 'Sushi' });
        insertMenu.run({ restaurant_id: r1Id, name: 'Tuna Roll', description: '6 pieces', price_cents: 900, image_url: null, category: 'Rolls' });
        const r2 = insertRestaurant.run({
            name: 'Pasta Corner',
            description: 'Italian comfort food',
            image_url: '/images/pasta.jpg',
            rating: 4.5,
            delivery_fee: 199,
            eta_minutes: 25
        });
        const r2Id = r2.lastInsertRowid;
        insertMenu.run({ restaurant_id: r2Id, name: 'Spaghetti Bolognese', description: 'Rich meat sauce', price_cents: 1500, image_url: null, category: 'Pasta' });
        insertMenu.run({ restaurant_id: r2Id, name: 'Carbonara', description: 'Creamy sauce', price_cents: 1600, image_url: null, category: 'Pasta' });
    }
}
migrate();
console.log('Migration complete');
//# sourceMappingURL=migrate.js.map