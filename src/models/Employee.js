const mongoose = require('mongoose');

const MonthSchema = new mongoose.Schema({
  month: String,
  salary: Number,
  leaves_taken: Number,
  projects_assigned: [String],
  performance_rating: Number,
  working_hours: Number,
  reason_for_leave: [String],
}, { _id: false });

const YearSchema = new mongoose.Schema({
  year: Number,
  months: [MonthSchema]
}, { _id: false });

const EmployeeSchema = new mongoose.Schema({
  employee_id: { type: String, index: true, unique: true, sparse: true },
  first_name: String,
  last_name: String,
  gender: String,
  date_of_birth: String,
  email: String,
  phone_number: String,
  joining_date: String,
  designation: String,
  department: String,
  reporting_manager: String,
  employment_type: String,
  work_location: String,
  employee_status: String,
  salary: Number,
  bank_account_number: String,
  pf_number: String,
  address_line1: String,
  address_line2: String,
  aadhar_number: String,
  pan_card_number: String,
  skills: [String],
  projects_assigned: [String],
  experience_years: Number,
  last_appraisal_date: String,
  performance_rating: Number,
  emp_own_city: String,
  emp_own_city_pincode: String,
  emp_own_state: String,
  company_email: String,
  login_username: String,
  login_password: String,
  role: String,
  history: [YearSchema],
}, { timestamps: true, strict: false });

module.exports = mongoose.model('Employee', EmployeeSchema);
