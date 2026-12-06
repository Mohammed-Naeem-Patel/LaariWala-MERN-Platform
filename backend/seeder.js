import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Vendor from './models/Vendor.js';
import connectDB from './config/db.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('🧹 Wiping all old users, vendors, and database records...');
    await Vendor.deleteMany({});
    await User.deleteMany({});

    // 1. Seed Secret Super-Admin Account
    await User.create({
      name: 'Super Admin',
      email: 'superadmin@laariwala.com',
      phone: '9999999999',
      password: 'SecretAdminPassword123',
      role: 'admin',
    });
    console.log('🔒 Secret Super-Admin account created (superadmin@laariwala.com)');

    // 2. Seed Exactly 15 Foodie Accounts
    console.log('🍔 Seeding 15 Foodies...');
    const foodieNames = [
      'Amit Patel', 'Priya Shah', 'Rohan Mehta', 'Sneha Joshi', 'Karan Verma',
      'Pooja Nair', 'Vikram Singh', 'Ananya Roy', 'Rajesh Kumar', 'Neha Gupta',
      'Manish Tiwari', 'Ritu Dave', 'Hardik Pandya', 'Dipti Solanki', 'Yash Trivedi'
    ];
    for (let i = 1; i <= 15; i++) {
      await User.create({
        name: foodieNames[i - 1],
        email: `foodie${i}@laariwala.com`,
        phone: `98765430${i < 10 ? '0' + i : i}`,
        password: 'password123',
        role: 'foodie',
      });
    }

    // 3. Seed Exactly 15 Static Vendors & Laaris (Mixed Online / Offline Status)
    console.log('🛒 Seeding 15 Static Vendors & Laaris...');
    const vendorDetails = [
      {
        name: 'Rahul Sharma', email: 'vendor1@laariwala.com', phone: '9876543201',
        laariName: 'Mahalaxmi Pav Bhaji & Vadapav', category: 'Pav Bhaji & Vadapav',
        address: 'Law Garden Street Food Zone, Ahmedabad', lat: 23.0258, lng: 72.5598,
        desc: 'Famous Amul Butter Pav Bhaji and crispy Vadapav since 1998.',
        img: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500',
        isOpen: true,
        menu: [{ name: 'Special Amul Pav Bhaji', price: 120, description: 'Served with 2 butter pavs', isVeg: true }, { name: 'Cheese Vadapav', price: 40, description: 'Loaded with grated cheese', isVeg: true }]
      },
      {
        name: 'Sunil Gupta', email: 'vendor2@laariwala.com', phone: '9876543202',
        laariName: 'Gupta Pani Puri & Chaat Center', category: 'Pani Puri & Chaat',
        address: 'HL College Road, Navrangpura, Ahmedabad', lat: 23.0375, lng: 72.5532,
        desc: 'Hygienic mineral water Pani Puri with 6 different spicy flavors.',
        img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500',
        isOpen: true,
        menu: [{ name: 'Puri Platter (8 Pcs)', price: 40, description: 'Mineral water pani puri', isVeg: true }, { name: 'Dahi Puri', price: 70, description: 'Sweet curd and sev', isVeg: true }]
      },
      {
        name: 'Murugan Swami', email: 'vendor3@laariwala.com', phone: '9876543203',
        laariName: 'Anna South Indian Dosa Hub', category: 'South Indian',
        address: 'IIM Road, Vastrapur, Ahmedabad', lat: 23.0304, lng: 72.5298,
        desc: 'Authentic crisp Masala Dosa, Mysore Masala & Soft Idli.',
        img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500',
        isOpen: false, // Offline for testing closed state
        menu: [{ name: 'Butter Masala Dosa', price: 110, description: 'Crispy rice crepe with potato masala', isVeg: true }, { name: 'Cheese Mysore Dosa', price: 140, description: 'Spicy garlic chutney with cheese', isVeg: true }]
      },
      {
        name: 'Jignesh Prajapati', email: 'vendor4@laariwala.com', phone: '9876543204',
        laariName: 'Manek Chowk Tawa Pulav', category: 'Chinese & Indo-Western',
        address: 'Manek Chowk Old City Market, Ahmedabad', lat: 23.0225, lng: 72.5850,
        desc: 'Late-night spicy tawa pulav and bhaji pav loaded with butter.',
        img: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500',
        isOpen: true,
        menu: [{ name: 'Special Tawa Pulav', price: 130, description: 'Spicy rice cooked on giant iron griddle', isVeg: true }, { name: 'Cheese Garlic Pulav', price: 160, description: 'Loaded with garlic and cheese', isVeg: true }]
      },
      {
        name: 'Kantibhai Darji', email: 'vendor5@laariwala.com', phone: '9876543205',
        laariName: 'Shreeji Dabeli & Vadapav', category: 'Pav Bhaji & Vadapav',
        address: 'C.G. Road, Navrangpura, Ahmedabad', lat: 23.0298, lng: 72.5601,
        desc: 'Kutchhi Dabeli with pomegranate seeds, peanuts, and sev.',
        img: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500',
        isOpen: false, // Offline for testing closed state
        menu: [{ name: 'Double Butter Dabeli', price: 35, description: 'Sweet and spicy potato stuffing in pav', isVeg: true }, { name: 'Cheese Jambo Dabeli', price: 55, description: 'Extra butter and cheese slice', isVeg: true }]
      },
      {
        name: 'Ramesh Iyer', email: 'vendor6@laariwala.com', phone: '9876543206',
        laariName: 'Dakshin Express Dosa', category: 'South Indian',
        address: 'Sindhu Bhavan Road, Thaltej, Ahmedabad', lat: 23.0520, lng: 72.5080,
        desc: 'Crispy paper roasts and schezwan cheese dosas.',
        img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500',
        isOpen: true,
        menu: [{ name: 'Paper Roast Dosa', price: 150, description: 'Extra-long crispy rice crepe', isVeg: true }, { name: 'Paneer Chilli Dosa', price: 170, description: 'Indo-Chinese fusion dosa', isVeg: true }]
      },
      {
        name: 'Manoj Thapa', email: 'vendor7@laariwala.com', phone: '9876543207',
        laariName: 'Royal Chinese & Momos', category: 'Chinese & Indo-Western',
        address: 'Bopal Cross Road, Bopal, Ahmedabad', lat: 23.0312, lng: 72.4632,
        desc: 'Steamed and fried momos with fiery red garlic dip.',
        img: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=500',
        isOpen: true,
        menu: [{ name: 'Veg Steamed Momos (8pcs)', price: 80, description: 'Soft dumplings with veggie filling', isVeg: true }, { name: 'Kurkure Paneer Momos', price: 120, description: 'Crunchy deep fried momos', isVeg: true }]
      },
      {
        name: 'Bharat Soni', email: 'vendor8@laariwala.com', phone: '9876543208',
        laariName: 'Bholenath Sev Khamani', category: 'Pani Puri & Chaat',
        address: 'Rto Circle, Shahibaug, Ahmedabad', lat: 23.0450, lng: 72.5812,
        desc: 'Traditional Amdavadi sev khamani and nylon khaman dhokla.',
        img: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500',
        isOpen: false, // Offline for testing closed state
        menu: [{ name: 'Special Sev Khamani', price: 60, description: 'Prepared from crushed chana daal with pomegranate', isVeg: true }, { name: 'Nylon Khaman (Plate)', price: 50, description: 'Soft spongy dhokla', isVeg: true }]
      },
      {
        name: 'Balwant Singh', email: 'vendor9@laariwala.com', phone: '9876543209',
        laariName: 'Kailash Paratha Stall', category: 'Pav Bhaji & Vadapav',
        address: 'Gujarat University Area, Ahmedabad', lat: 23.0390, lng: 72.5450,
        desc: 'Tandoori stuffed parathas dripping with fresh white butter.',
        img: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500',
        isOpen: true,
        menu: [{ name: 'Aloo Pyaz Butter Paratha', price: 90, description: 'Served with curd and pickle', isVeg: true }, { name: 'Paneer Cheese Paratha', price: 130, description: 'Loaded with grated paneer and cheese', isVeg: true }]
      },
      {
        name: 'Imran Khan', email: 'vendor10@laariwala.com', phone: '9876543210',
        laariName: 'Mumbai Special Frankie', category: 'Chinese & Indo-Western',
        address: 'Prahlad Nagar Garden, Ahmedabad', lat: 23.0125, lng: 72.5110,
        desc: 'Rolls stuffed with spicy potato or paneer tikka and sauces.',
        img: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500',
        isOpen: true,
        menu: [{ name: 'Mexican Cheese Frankie', price: 90, description: 'Spicy bean and cheese roll', isVeg: true }, { name: 'Paneer Tikka Frankie', price: 110, description: 'Tandoori paneer chunks wrapped in roti', isVeg: true }]
      },
      {
        name: 'Chirag Patel', email: 'vendor11@laariwala.com', phone: '9876543211',
        laariName: 'Radhe Sandwich & Grill', category: 'Pav Bhaji & Vadapav',
        address: 'Satellite Road, Ahmedabad', lat: 23.0280, lng: 72.5190,
        desc: 'Three-layer grilled sandwiches loaded with cheese and green chutney.',
        img: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500',
        isOpen: false, // Offline for testing closed state
        menu: [{ name: 'Bombay Masala Grill Sandwich', price: 100, description: 'Potatoes, beetroot, cucumber and cheese', isVeg: true }, { name: 'Chocolate Cheese Sandwich', price: 120, description: 'Dessert sandwich with melted chocolate', isVeg: true }]
      },
      {
        name: 'Gokalji Maharaj', email: 'vendor12@laariwala.com', phone: '9876543212',
        laariName: 'Jodhpur Sweets & Samosa', category: 'Pani Puri & Chaat',
        address: 'Maninagar Char Rasta, Ahmedabad', lat: 22.9950, lng: 72.6020,
        desc: 'Jodhpuri pyaz samosa and piping hot jalebis.',
        img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500',
        isOpen: true,
        menu: [{ name: 'Pyaz Samosa (2 Pcs)', price: 40, description: 'Crispy pastry with spicy onion filling', isVeg: true }, { name: 'Kesar Jalebi (100g)', price: 50, description: 'Crispy fried batter soaked in sugar syrup', isVeg: true }]
      },
      {
        name: 'Gurpreet Singh', email: 'vendor13@laariwala.com', phone: '9876543213',
        laariName: 'Punjab Tandoori Tikka', category: 'Chinese & Indo-Western',
        address: 'Drive In Road, Memnagar, Ahmedabad', lat: 23.0470, lng: 72.5350,
        desc: 'Smoky tandoori paneer tikkas and soya chaaps.',
        img: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=500',
        isOpen: true,
        menu: [{ name: 'Afghani Malai Chaap', price: 140, description: 'Creamy marinated soya chaap grilled on skewers', isVeg: true }, { name: 'Paneer Tikka Dry', price: 180, description: 'Spicy charcoal-grilled cottage cheese', isVeg: true }]
      },
      {
        name: 'Lalchand Advani', email: 'vendor14@laariwala.com', phone: '9876543214',
        laariName: 'Sindhi Dal Pakwan Hub', category: 'Pani Puri & Chaat',
        address: 'Gandhinagar Sector 21 Market, Gandhinagar', lat: 23.2156, lng: 72.6369,
        desc: 'Crispy fried pakwan served with spicy chana dal and chutneys.',
        img: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500',
        isOpen: false, // Offline for testing closed state
        menu: [{ name: 'Classic Dal Pakwan', price: 70, description: '2 crispy pakwans with piping hot chana dal', isVeg: true }]
      },
      {
        name: 'Krupa Master', email: 'vendor15@laariwala.com', phone: '9876543215',
        laariName: 'Ahmedabad Cold Cocoa', category: 'Chinese & Indo-Western',
        address: 'Infocity, Gandhinagar', lat: 23.1920, lng: 72.6340,
        desc: 'Thick creamy chocolate cold cocoa topped with ice cream and choco chips.',
        img: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500',
        isOpen: true,
        menu: [{ name: 'Special Thick Cold Cocoa', price: 80, description: 'Rich chocolate beverage with crushed ice', isVeg: true }, { name: 'Brownie Shake', price: 110, description: 'Blended with chocolate brownie', isVeg: true }]
      }
    ];

    for (let vData of vendorDetails) {
      const userDoc = await User.create({
        name: vData.name,
        email: vData.email,
        phone: vData.phone,
        password: 'password123',
        role: 'vendor',
      });

      await Vendor.create({
        user: userDoc._id,
        laariName: vData.laariName,
        category: vData.category,
        description: vData.desc,
        address: vData.address,
        location: { lat: vData.lat, lng: vData.lng },
        timing: '4:00 PM - 11:00 PM',
        rating: (4.5 + Math.random() * 0.4).toFixed(1),
        isOpen: vData.isOpen, // Uses the mix of true and false states
        image: vData.img,
        menu: vData.menu,
      });
    }

    console.log('✨ Database successfully reset and populated with 15 Foodies and mixed Online/Offline Vendors!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();