require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Hub.deleteMany({});
    const hubs = await Hub.insertMany([
      { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
      { name: 'Surat Ring Road Hub', city: 'Surat', pincode: '395002', isOperational: true },
      { name: 'Vadodara Alkapuri Hub', city: 'Vadodara', pincode: '390007', isOperational: false },
    ]);
    console.log(`Seeded ${hubs.length} hubs.`);

    const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.com' });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent@123', 10);
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: 'agent@swiftparcel.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded default agent: agent@swiftparcel.com / Agent@123');
    }

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seedData();
