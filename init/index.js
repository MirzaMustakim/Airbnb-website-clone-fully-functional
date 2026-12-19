const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const initData = require('./data.js');
const Listing = require('../models/listing.js');

async function main() {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL is not set");
    }
    await mongoose.connect(process.env.MONGO_URL);
  }
  main().then(()=>{
                console.log("Connected to db");
  }).catch(()=>{
           console.log("error is here");
});
 
// ====================================================
const initDB = async () => {
  await Listing.deleteMany({});

  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner:'69b05ec0007bd7a777dc9181',
  }));

  await Listing.insertMany(initData.data);

  console.log("Data was initialized");
};
initDB();