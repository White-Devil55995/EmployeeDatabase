require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Employee = require('../src/models/Employee');

(async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ Missing MONGODB_URI in .env');
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log('✅ Connected to MongoDB');

  const filePath = path.join(__dirname, '..', 'data', 'full_employee_dataset_with_working_hours_and_reasons.json');
  if (!fs.existsSync(filePath)) {
    console.error('❌ JSON file not found at:', filePath);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  const json = JSON.parse(raw);
  console.log(`📦 Loaded ${json.length} employees from JSON`);

  let upserts = 0;
  for (const item of json) {
    await Employee.findOneAndUpdate(
      { employee_id: item.employee_id },
      { $set: item },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    upserts++;
  }

  console.log(` Import complete. Upserts: ${upserts}`);
  await mongoose.disconnect();
  process.exit(0);
})().catch(async (err) => {
  console.error('Import failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
