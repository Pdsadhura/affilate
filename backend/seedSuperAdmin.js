const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/affiliate_amazon');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const importData = async () => {
  await connectDB();

  try {
    // Optional: await User.deleteMany(); // We only delete users if we want a fresh start, let's keep them

    // Check if Super Admin exists
    const superAdminExists = await User.findOne({ role: 'superadmin' });
    
    let superAdmin;

    if (!superAdminExists) {
      superAdmin = await User.create({
        email: 'superadmin@example.com',
        password: 'password123',
        role: 'superadmin',
      });
      console.log('Super Admin created (superadmin@example.com / password123)');
    } else {
      superAdmin = superAdminExists;
      console.log('Super Admin already exists.');
    }

    // Now, assign all existing products to the Super Admin (if they have no adminId or we want to fix their schema)
    // Because we just added adminId to Product schema, existing products will cause crashes if adminId is populated or accessed.
    await Product.updateMany(
      { adminId: { $exists: false } }, 
      { $set: { adminId: superAdmin._id } }
    );
    console.log('Orphaned products assigned to Super Admin.');

    process.exit();
  } catch (error) {
    console.error(`Error with seed script: ${error}`);
    process.exit(1);
  }
};

importData();
