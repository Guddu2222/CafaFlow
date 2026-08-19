import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { MenuItem } from '../models/MenuItem.js';
import { env } from '../config/env.js';

const seedUsers = [
  {
    name: 'Eleanor Vance (Admin)',
    email: 'admin@cafeflow.com',
    password: 'AdminPass123!',
    role: 'ADMIN',
    phone: '+1 (555) 019-2831',
    emailVerified: true,
  },
  {
    name: 'Marcus Sterling (Manager)',
    email: 'manager@cafeflow.com',
    password: 'ManagerPass123!',
    role: 'MANAGER',
    phone: '+1 (555) 019-8274',
    emailVerified: true,
  },
  {
    name: 'Sophia Martinez (Staff)',
    email: 'staff@cafeflow.com',
    password: 'StaffPass123!',
    role: 'STAFF',
    phone: '+1 (555) 019-3391',
    emailVerified: true,
  },
  {
    name: 'David Chen (Customer)',
    email: 'customer@cafeflow.com',
    password: 'CustomerPass123!',
    role: 'CUSTOMER',
    phone: '+1 (555) 019-4402',
    emailVerified: true,
  },
];

const seedCategories = [
  {
    name: 'Coffee',
    slug: 'coffee',
    description: 'Artisanal espresso drinks, pour-overs, and cold brews crafted with single-origin beans.',
    image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
    displayOrder: 1,
    isActive: true,
  },
  {
    name: 'Tea & Infusions',
    slug: 'tea',
    description: 'Aromatic loose-leaf teas, authentic masala chai, and soothing herbal infusions.',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    displayOrder: 2,
    isActive: true,
  },
  {
    name: 'Cold Beverages',
    slug: 'cold-beverages',
    description: 'Chilled frappes, iced lattes, sparkling coolers, and fresh fruit smoothies.',
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80',
    displayOrder: 3,
    isActive: true,
  },
  {
    name: 'Breakfast & Bakery',
    slug: 'breakfast',
    description: 'Flaky croissants, sourdough toasts, avocado bowls, and freshly baked muffins.',
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=80',
    displayOrder: 4,
    isActive: true,
  },
  {
    name: 'Sandwiches & Wraps',
    slug: 'sandwiches',
    description: 'Gourmet panini, toasted club sandwiches, and loaded vegetarian wraps.',
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
    displayOrder: 5,
    isActive: true,
  },
  {
    name: 'Main Course & Pasta',
    slug: 'main-course',
    description: 'Hearty pastas, rice bowls, and comforting artisanal mains.',
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    displayOrder: 6,
    isActive: true,
  },
  {
    name: 'Desserts & Sweets',
    slug: 'desserts',
    description: 'Rich chocolate brownies, creamy cheesecakes, and delicate tarts.',
    image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=80',
    displayOrder: 7,
    isActive: true,
  },
];

const runSeed = async () => {
  try {
    console.log('🌱 Starting CaféFlow seed script...');
    await mongoose.connect(env.MONGODB_URI);
    console.log('🍃 Connected to MongoDB');

    // 1. Seed Users
    for (const userData of seedUsers) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        console.log(`ℹ️  User already exists: ${userData.email}`);
        continue;
      }

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(userData.password, salt);

      await User.create({
        name: userData.name,
        email: userData.email,
        passwordHash,
        role: userData.role,
        phone: userData.phone,
        emailVerified: userData.emailVerified,
        isActive: true,
      });

      console.log(`✅ Seeded ${userData.role}: ${userData.email}`);
    }

    // 2. Seed Categories
    const categoryMap: Record<string, mongoose.Types.ObjectId> = {};

    for (const catData of seedCategories) {
      let category = await Category.findOne({ slug: catData.slug });
      if (!category) {
        category = await Category.create(catData);
        console.log(`✅ Seeded Category: ${catData.name}`);
      } else {
        console.log(`ℹ️  Category already exists: ${catData.name}`);
      }
      categoryMap[catData.slug] = category._id as mongoose.Types.ObjectId;
    }

    // 3. Seed Menu Items
    const seedMenuItems = [
      // Coffee
      {
        name: 'Classic Cappuccino',
        slug: 'classic-cappuccino',
        description: 'Rich espresso topped with equal parts steamed milk and thick micro-foam, dusted with organic cocoa powder.',
        categoryId: categoryMap['coffee'],
        price: 169,
        image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 7,
        tags: ['Popular', 'Hot', 'Espresso'],
        ingredients: ['Espresso shot', 'Full cream milk', 'Cocoa powder'],
        allergens: ['Dairy'],
        calories: 120,
        customizationGroups: [
          {
            name: 'Size',
            required: true,
            options: [
              { name: 'Regular (250ml)', priceModifier: 0 },
              { name: 'Large (350ml)', priceModifier: 40 },
            ],
          },
          {
            name: 'Milk Preference',
            required: false,
            options: [
              { name: 'Whole Milk', priceModifier: 0 },
              { name: 'Oat Milk', priceModifier: 30 },
              { name: 'Almond Milk', priceModifier: 35 },
            ],
          },
          {
            name: 'Extra Flavors',
            required: false,
            options: [
              { name: 'Extra Shot Espresso', priceModifier: 30 },
              { name: 'Vanilla Syrup', priceModifier: 25 },
              { name: 'Caramel Drizzle', priceModifier: 25 },
            ],
          },
        ],
        displayOrder: 1,
      },
      {
        name: 'Hazelnut Cafe Latte',
        slug: 'hazelnut-cafe-latte',
        description: 'Smooth espresso combined with velvety steamed milk and infused with roasted hazelnut essence.',
        categoryId: categoryMap['coffee'],
        price: 189,
        image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 8,
        tags: ['Bestseller', 'Sweet', 'Signature'],
        ingredients: ['Espresso', 'Steamed milk', 'Hazelnut syrup'],
        allergens: ['Dairy', 'Nuts'],
        calories: 180,
        customizationGroups: [
          {
            name: 'Size',
            required: true,
            options: [
              { name: 'Medium (300ml)', priceModifier: 0 },
              { name: 'Large (400ml)', priceModifier: 45 },
            ],
          },
        ],
        displayOrder: 2,
      },
      {
        name: 'Americano Originale',
        slug: 'americano-originale',
        description: 'Double shot of rich arabica espresso diluted with hot water for a bold, smooth body.',
        categoryId: categoryMap['coffee'],
        price: 139,
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 5,
        tags: ['Zero Sugar', 'Bold', 'Vegan'],
        ingredients: ['100% Arabica Espresso', 'Filtered Hot Water'],
        allergens: [],
        calories: 15,
        customizationGroups: [],
        displayOrder: 3,
      },
      {
        name: 'Signature Mocha Frappe',
        slug: 'signature-mocha-frappe',
        description: 'Dark Belgian chocolate sauce blended with espresso, ice, and cold milk, topped with fresh whipped cream.',
        categoryId: categoryMap['coffee'],
        price: 219,
        image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 10,
        tags: ['Cold', 'Indulgent', 'Chocolate'],
        ingredients: ['Espresso', 'Dark chocolate', 'Milk', 'Whipped cream'],
        allergens: ['Dairy'],
        calories: 320,
        customizationGroups: [],
        displayOrder: 4,
      },

      // Tea & Infusions
      {
        name: 'Artisanal Masala Chai',
        slug: 'artisanal-masala-chai',
        description: 'Traditional Assam black tea brewed with fresh crushed ginger, cardamom, cinnamon, and whole milk.',
        categoryId: categoryMap['tea'],
        price: 99,
        image: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 6,
        tags: ['Hot', 'Traditional', 'Spiced'],
        ingredients: ['Assam Black Tea', 'Fresh Ginger', 'Cardamom', 'Milk', 'Jaggery'],
        allergens: ['Dairy'],
        calories: 90,
        customizationGroups: [
          {
            name: 'Sweetness',
            required: true,
            options: [
              { name: 'Standard Sweet', priceModifier: 0 },
              { name: 'Less Sugar', priceModifier: 0 },
              { name: 'Unsweetened', priceModifier: 0 },
            ],
          },
        ],
        displayOrder: 5,
      },
      {
        name: 'Japanese Matcha Green Tea Latte',
        slug: 'japanese-matcha-latte',
        description: 'Ceremonial grade Uji matcha whisked with steamed almond milk and touch of wildflower honey.',
        categoryId: categoryMap['tea'],
        price: 229,
        image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 8,
        tags: ['Antioxidant', 'Superfood', 'Matcha'],
        ingredients: ['Ceremonial Matcha powder', 'Almond milk', 'Honey'],
        allergens: ['Nuts'],
        calories: 140,
        customizationGroups: [],
        displayOrder: 6,
      },

      // Cold Beverages
      {
        name: 'Spanish Iced Latte',
        slug: 'spanish-iced-latte',
        description: 'Double espresso poured over ice, chilled milk, and sweet condensed milk for a silky finish.',
        categoryId: categoryMap['cold-beverages'],
        price: 209,
        image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 7,
        tags: ['Cold', 'Sweet', 'Bestseller'],
        ingredients: ['Espresso', 'Condensed milk', 'Whole milk', 'Ice'],
        allergens: ['Dairy'],
        calories: 240,
        customizationGroups: [],
        displayOrder: 7,
      },
      {
        name: 'Passion Fruit Mint Cooler',
        slug: 'passion-fruit-mint-cooler',
        description: 'Sparkling tonic infused with real passion fruit pulp, crushed garden mint, and fresh lime juice.',
        categoryId: categoryMap['cold-beverages'],
        price: 179,
        image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 5,
        tags: ['Refreshing', 'Vegan', 'Fizzy'],
        ingredients: ['Passion fruit pulp', 'Fresh mint', 'Lime', 'Sparkling water'],
        allergens: [],
        calories: 95,
        customizationGroups: [],
        displayOrder: 8,
      },

      // Breakfast & Bakery
      {
        name: 'Avocado Sourdough Toast',
        slug: 'avocado-sourdough-toast',
        description: 'Smashed Haas avocado on toasted sourdough bread with cherry tomatoes, feta cheese, microgreens, and chili flakes.',
        categoryId: categoryMap['breakfast'],
        price: 289,
        image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 12,
        tags: ['Healthy', 'Breakfast', 'Artisanal'],
        ingredients: ['Sourdough', 'Avocado', 'Feta cheese', 'Cherry tomatoes', 'Chili flakes'],
        allergens: ['Gluten', 'Dairy'],
        calories: 340,
        customizationGroups: [
          {
            name: 'Add-ons',
            required: false,
            options: [
              { name: 'Extra Poached Egg', priceModifier: 40 },
              { name: 'Extra Feta Cheese', priceModifier: 35 },
            ],
          },
        ],
        displayOrder: 9,
      },
      {
        name: 'Butter Croissant Deluxe',
        slug: 'butter-croissant-deluxe',
        description: 'Golden, flaky French pastry baked with 100% Normandy butter. Served warm with berry jam.',
        categoryId: categoryMap['breakfast'],
        price: 149,
        image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 5,
        tags: ['Fresh Baked', 'Classic'],
        ingredients: ['Wheat flour', 'Normandy Butter', 'Yeast', 'Sugar'],
        allergens: ['Gluten', 'Dairy'],
        calories: 260,
        customizationGroups: [],
        displayOrder: 10,
      },

      // Sandwiches & Wraps
      {
        name: 'Triple Deck Club Sandwich',
        slug: 'triple-deck-club-sandwich',
        description: 'Layered toasted sandwich with grilled cottage cheese, spiced mayo, crisp lettuce, cucumber, tomato, and sharp cheddar.',
        categoryId: categoryMap['sandwiches'],
        price: 269,
        image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 15,
        tags: ['Satisfying', 'Lunch', 'Chef Special'],
        ingredients: ['Multi-grain bread', 'Paneer', 'Cheddar cheese', 'Spiced mayo', 'Lettuce'],
        allergens: ['Gluten', 'Dairy'],
        calories: 450,
        customizationGroups: [
          {
            name: 'Bread Type',
            required: true,
            options: [
              { name: 'Multi-grain Bread', priceModifier: 0 },
              { name: 'Artisanal Sourdough', priceModifier: 30 },
            ],
          },
        ],
        displayOrder: 11,
      },
      {
        name: 'Grilled Spinach & Corn Panini',
        slug: 'spinach-corn-panini',
        description: 'Warm ciabatta bread stuffed with creamy spinach, sweet corn kernels, mozzarella, and crushed black pepper.',
        categoryId: categoryMap['sandwiches'],
        price: 239,
        image: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 12,
        tags: ['Cheesy', 'Grilled'],
        ingredients: ['Ciabatta', 'Baby spinach', 'Sweet corn', 'Mozzarella', 'Cream sauce'],
        allergens: ['Gluten', 'Dairy'],
        calories: 380,
        customizationGroups: [],
        displayOrder: 12,
      },

      // Main Course & Pasta
      {
        name: 'Truffle Mushroom Penne Pasta',
        slug: 'truffle-mushroom-penne',
        description: 'Penne pasta tossed in a creamy wild mushroom truffle sauce, finished with shaved parmesan and fresh parsley.',
        categoryId: categoryMap['main-course'],
        price: 349,
        image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 18,
        tags: ['Gourmet', 'Italian', 'Rich'],
        ingredients: ['Durum wheat penne', 'Button mushrooms', 'Truffle oil', 'Heavy cream', 'Parmesan'],
        allergens: ['Gluten', 'Dairy'],
        calories: 520,
        customizationGroups: [],
        displayOrder: 13,
      },
      {
        name: 'Arrabbiata Spicy Tomato Spaghetti',
        slug: 'arrabbiata-spaghetti',
        description: 'Classic Italian spaghetti in a fiery San Marzano tomato sauce infused with garlic, red chili, and fresh basil.',
        categoryId: categoryMap['main-course'],
        price: 319,
        image: 'https://images.unsplash.com/photo-1621996346565-e3def6164286?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1621996346565-e3def6164286?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: false, // Intentionally marked unavailable for testing
        preparationTime: 16,
        tags: ['Spicy', 'Vegan Friendly'],
        ingredients: ['Spaghetti', 'San Marzano tomatoes', 'Garlic', 'Chili flakes', 'Extra virgin olive oil'],
        allergens: ['Gluten'],
        calories: 410,
        customizationGroups: [],
        displayOrder: 14,
      },

      // Desserts & Sweets
      {
        name: 'Fudge Walnut Brownie',
        slug: 'fudge-walnut-brownie',
        description: 'Warm, gooey chocolate fudge brownie baked with toasted walnuts. Served with a scoop of vanilla bean ice cream.',
        categoryId: categoryMap['desserts'],
        price: 179,
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 6,
        tags: ['Indulgent', 'Warm', 'Decadent'],
        ingredients: ['Dark chocolate', 'Cocoa powder', 'Walnuts', 'Flour', 'Butter', 'Vanilla ice cream'],
        allergens: ['Gluten', 'Dairy', 'Nuts'],
        calories: 390,
        customizationGroups: [
          {
            name: 'Ice Cream Scoop',
            required: false,
            options: [
              { name: 'Vanilla Bean Ice Cream', priceModifier: 0 },
              { name: 'Extra Vanilla Scoop', priceModifier: 35 },
              { name: 'Chocolate Fudge Scoop', priceModifier: 40 },
            ],
          },
        ],
        displayOrder: 15,
      },
      {
        name: 'New York Baked Cheesecake',
        slug: 'new-york-cheesecake',
        description: 'Classic dense and creamy cheesecake on a graham cracker crust, topped with house-made blueberry compote.',
        categoryId: categoryMap['desserts'],
        price: 249,
        image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
        images: ['https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80'],
        isVeg: true,
        isAvailable: true,
        preparationTime: 5,
        tags: ['Bestseller', 'Creamy', 'Signature'],
        ingredients: ['Cream cheese', 'Graham crackers', 'Blueberries', 'Butter', 'Sugar'],
        allergens: ['Gluten', 'Dairy'],
        calories: 460,
        customizationGroups: [],
        displayOrder: 16,
      },
    ];

    for (const itemData of seedMenuItems) {
      const existing = await MenuItem.findOne({ slug: itemData.slug });
      if (!existing) {
        await MenuItem.create(itemData);
        console.log(`✅ Seeded Menu Item: ${itemData.name}`);
      } else {
        console.log(`ℹ️  Menu Item already exists: ${itemData.name}`);
      }
    }

    console.log('\n🎉 Seed completed successfully!');
    console.log('--------------------------------------------------');
    console.log('Demo Credentials:');
    console.log('• Admin:    admin@cafeflow.com    / AdminPass123!');
    console.log('• Manager:  manager@cafeflow.com  / ManagerPass123!');
    console.log('• Staff:    staff@cafeflow.com    / StaffPass123!');
    console.log('• Customer: customer@cafeflow.com / CustomerPass123!');
    console.log('--------------------------------------------------');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed script error:', error);
    process.exit(1);
  }
};

runSeed();
