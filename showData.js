require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.log('Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};

const showData = async () => {
  await connectDB();

  const inventoryModel = require('./models/inventoryModel');
  const bloodRequestModel = require('./models/bloodRequestModel');
  const userModel = require('./models/userModel');

  // Add A- blood donation
  const org = await userModel.findOne({ email: 'saveblood@org.com' });
  const donor = await userModel.findOne({ role: 'donar' });
  const newInventory = new inventoryModel({
    organisation: org._id,
    bloodGroup: 'A-',
    quantity: 450,
    inventoryType: 'in',
    status: 'Completed',
    email: donor.email,
    donar: donor._id
  });
  await newInventory.save();
  console.log('Added A- blood donation');

  console.log('\n=== INVENTORY DATA ===');
  const inventories = await inventoryModel.find({}).populate('organisation').populate('donar').populate('hospital');
  inventories.forEach(inv => {
    console.log(`ID: ${inv._id}, Type: ${inv.inventoryType}, Blood: ${inv.bloodGroup}, Qty: ${inv.quantity} ML, Org: ${inv.organisation?.organisationName || inv.organisation?.name}, Status: ${inv.status}`);
  });

  console.log('\n=== BLOOD REQUESTS ===');
  const requests = await bloodRequestModel.find({}).populate('organisation').populate('hospital');
  requests.forEach(req => {
    console.log(`ID: ${req._id}, Hospital: ${req.hospital?.hospitalName || req.hospital?.name}, Org: ${req.organisation?.organisationName || req.organisation?.name}, Blood: ${req.bloodGroup}, Qty: ${req.quantity}, Status: ${req.status}`);
  });

  process.exit(0);
};

showData();