import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

const catalogue = [
  ['Alphonso Mango',     'fruit',     249, 'kg',   40, 'Sweet Ratnagiri Alphonso.'],
  ['Banana (Yelakki)',   'fruit',      65, 'dozen',120, 'Small, fragrant, sweet.'],
  ['Pomegranate',        'fruit',     180, 'kg',   35, 'Juicy, antioxidant-rich.'],
  ['Apple (Shimla)',     'fruit',     165, 'kg',   60, 'Crisp, mildly tart.'],
  ['Tomato (Hybrid)',    'vegetable',  38, 'kg',  200, 'Firm salad tomatoes.'],
  ['Baby Spinach',       'vegetable',  45, 'bunch',80, 'Tender, ready-washed.'],
  ['Broccoli',           'vegetable', 120, 'kg',   25, 'Tight green florets.'],
  ['Carrot (Ooty)',      'vegetable',  52, 'kg',  150, 'Sweet red carrots.'],
  ['Green Peas',         'vegetable',  90, 'kg',   70, 'Fresh shelled peas.'],
  ['Moong Sprouts',      'sprout',     60, '250g', 90, 'Sprouted fresh daily.'],
  ['Chana Sprouts',      'sprout',     55, '250g', 75, 'High-fibre chana.'],
  ['Mixed Sprout Salad', 'sprout',     85, '300g', 50, 'Moong + chana + lentil.'],
];

const run = async () => {
  await connectDB();

  const demoUsers = [
    { name: 'Ravi Kumar', email: 'vendor@fresh.com', password: 'vendor123', role: 'vendor', vendorName: 'Fresh Farm' },
    { name: 'Meera Das', email: 'vendor2@fresh.com', password: 'vendor123', role: 'vendor', vendorName: 'Green Basket' },
    { name: 'Asha Patel', email: 'customer@fresh.com', password: 'customer123', role: 'customer' },
  ];

  const users = [];
  for (const details of demoUsers) {
    let user = await User.findOne({ email: details.email });
    if (!user) user = await User.create(details);
    users.push(user);
  }

  const [vendorA, vendorB] = users;
  let created = 0;
  for (const [i, row] of catalogue.entries()) {
    const [name, category, price, unit, stock, description] = row;
    const existing = await Product.findOne({ name, vendor: i % 2 === 0 ? vendorA._id : vendorB._id });
    if (!existing) {
      await Product.create({
        name, category, price, unit, stock, description,
        vendor: i % 2 === 0 ? vendorA._id : vendorB._id,
      });
      created += 1;
    }
  }

  console.log(`Seed complete. Added ${created} missing products; existing data was preserved.`);
  console.log('   vendor@fresh.com    / vendor123');
  console.log('   vendor2@fresh.com   / vendor123');
  console.log('   customer@fresh.com  / customer123');

  await mongoose.disconnect();
};

run().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
