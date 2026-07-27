'use strict';

const { getDb } = require('./db');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

function seed() {
  const db = getDb();

  // Seed users
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@tokopk.com');
  if (!existingUser) {
    const hashedPassword = bcrypt.hashSync('Admin@123', 10);
    const hashedPassword2 = bcrypt.hashSync('User@123', 10);

    db.prepare(`INSERT INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)`).run(
      uuidv4(), 'admin', 'admin@tokopk.com', hashedPassword, 'admin'
    );
    db.prepare(`INSERT INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)`).run(
      uuidv4(), 'user1', 'user@tokopk.com', hashedPassword2, 'user'
    );
    console.log('Users seeded.');
  }

  // Seed products
  const existingProduct = db.prepare('SELECT id FROM products LIMIT 1').get();
  if (!existingProduct) {
    const products = [
      {
        id: uuidv4(),
        name: 'Laptop ASUS ROG Strix G16',
        description: 'Gaming laptop dengan prosesor Intel Core i7-13650HX, RAM 16GB DDR5, SSD 512GB, GPU NVIDIA RTX 4060',
        category: 'Laptop',
        price: 18500000,
        stock: 10,
        image_url: '/images/Laptop ASUS ROG Strix G16.webp'
      },
      {
        id: uuidv4(),
        name: 'Monitor LG UltraWide 27"',
        description: 'Monitor IPS 27 inci QHD 2560x1440, refresh rate 144Hz, response time 1ms',
        category: 'Monitor',
        price: 4200000,
        stock: 15,
        image_url: '/images/Monitor LG UltraWide 27.webp'
      },
      {
        id: uuidv4(),
        name: 'Keyboard Mechanical Rexus Warrior RX MX9.1',
        description: 'Keyboard mechanical gaming dengan switch Blue, RGB backlight, TKL layout',
        category: 'Keyboard',
        price: 650000,
        stock: 25,
        image_url: '/images/Keyboard Mechanical Rexus Warrior RX MX9.1.webp'
      },
      {
        id: uuidv4(),
        name: 'Mouse Gaming Logitech G502 X',
        description: 'Mouse gaming dengan sensor HERO 25K, 13 tombol yang dapat diprogram, bobot yang dapat disesuaikan',
        category: 'Mouse',
        price: 950000,
        stock: 20,
        image_url: '/images/Mouse Gaming Logitech G502 X.webp'
      },
      {
        id: uuidv4(),
        name: 'Headset Gaming Rexus Vonix F55',
        description: 'Headset gaming dengan driver 50mm, mikrofon dengan noise cancelling, kompatibel PC dan konsol',
        category: 'Headset',
        price: 450000,
        stock: 30,
        image_url: '/images/Headset Gaming Rexus Vonix F55.webp'
      },
      {
        id: uuidv4(),
        name: 'SSD Samsung 870 EVO 1TB',
        description: 'SSD SATA 2.5 inci kapasitas 1TB, kecepatan baca 560MB/s, kecepatan tulis 530MB/s',
        category: 'Storage',
        price: 1350000,
        stock: 18,
        image_url: '/images/SSD Samsung 870 EVO 1TB.webp'
      },
      {
        id: uuidv4(),
        name: 'RAM Corsair Vengeance DDR4 16GB',
        description: 'RAM DDR4 16GB (2x8GB) 3200MHz, heatspreader aluminium, kompatibel dengan Intel dan AMD',
        category: 'RAM',
        price: 850000,
        stock: 22,
        image_url: '/images/RAM Corsair Vengeance DDR4 16GB.webp'
      },
      {
        id: uuidv4(),
        name: 'GPU NVIDIA GeForce RTX 4070',
        description: 'Kartu grafis dengan 5888 CUDA cores, 12GB GDDR6X, PCIe 4.0, cocok untuk gaming 1440p',
        category: 'GPU',
        price: 9800000,
        stock: 5,
        image_url: '/images/GPU NVIDIA GeForce RTX 4070.webp'
      },
      {
        id: uuidv4(),
        name: 'GPU NVIDIA RTX 4090',
        description: 'Kartu grafis flagship NVIDIA RTX 4090 24GB GDDR6X, 16384 CUDA cores, performa tertinggi untuk gaming 4K dan workstation',
        category: 'GPU',
        price: 25000000,
        stock: 3,
        image_url: '/images/GPU NVIDIA RTX 4090.webp'
      },
      {
        id: uuidv4(),
        name: 'CPU Intel Core i7-13700K',
        description: 'Prosesor Intel Core i7 gen 13 dengan 16 core (8P+8E), 24 thread, boost clock 5.4GHz',
        category: 'CPU',
        price: 6200000,
        stock: 8,
        image_url: '/images/CPU Intel Core i7-13700K.webp'
      },
      {
        id: uuidv4(),
        name: 'Webcam Logitech C920 HD Pro',
        description: 'Webcam Full HD 1080p, autofocus, mikrofon stereo bawaan, kompatibel Zoom dan Teams',
        category: 'Webcam',
        price: 1100000,
        stock: 35,
        image_url: '/images/Webcam Logitech C920 HD Pro.webp'
      }
    ];

    const insertProduct = db.prepare(
      `INSERT INTO products (id, name, description, category, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    const insertMany = db.transaction((prods) => {
      for (const p of prods) {
        insertProduct.run(p.id, p.name, p.description, p.category, p.price, p.stock, p.image_url);
      }
    });

    insertMany(products);
    console.log('Products seeded.');
  }

  console.log('Seeding complete.');
}

seed();
