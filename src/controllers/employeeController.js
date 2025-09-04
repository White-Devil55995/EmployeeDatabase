const Employee = require('../models/Employee');
const mongoose = require('mongoose');

function isObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function buildQuery(q, department) {
  const query = {};
  if (q) {
    query.$or = [
      { first_name: new RegExp(q, 'i') },
      { last_name: new RegExp(q, 'i') },
      { email: new RegExp(q, 'i') },
      { employee_id: new RegExp(q, 'i') },
      { department: new RegExp(q, 'i') },
    ];
  }
  if (department) query.department = department;
  return query;
}

exports.getSummary = async (req, res, next) => {
  try {
    // Select only employee_id, first_name, last_name
    const employees = await Employee.find({}, 'employee_id first_name last_name').sort({ first_name: 1 });
    res.json(employees);
  } catch (err) {
    next(err);
  }
};

// exports.getAll = async (req, res, next) => {
//   try {
//     const { page = 1, limit = 20, q, department } = req.query;
//     const query = buildQuery(q, department);
//     const skip = (parseInt(page) - 1) * parseInt(limit);

//     const [items, total] = await Promise.all([
//       Employee.find(query).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
//       Employee.countDocuments(query),
//     ]);

//     res.json({
//       data: items,
//       meta: {
//         total,
//         page: parseInt(page),
//         pages: Math.ceil(total / parseInt(limit)),
//         limit: parseInt(limit),
//       }
//     });
//   } catch (err) { next(err); }
// };


exports.getAll = async (req, res, next) => {
  try {
    const { q, department } = req.query;
    const query = buildQuery(q, department);

    // Fetch all employees without pagination
    const items = await Employee.find(query).sort({ createdAt: -1 });
    const total = await Employee.countDocuments(query);

    res.json({
      data: items,
      meta: {
        total,
      }
    });
  } catch (err) {
    next(err);
  }
};
async function findByAnyId(id) {
  let doc = await Employee.findOne({ employee_id: id });
  if (!doc && isObjectId(id)) doc = await Employee.findById(id);
  return doc;
}

exports.getOne = async (req, res, next) => {
  try {
    const emp = await findByAnyId(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json(emp);
  } catch (err) { next(err); }
};

function generateEmployeeId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `EMP${Date.now().toString().slice(-5)}${rand}`;
}

exports.create = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.employee_id) payload.employee_id = generateEmployeeId();
    const emp = new Employee(payload);
    await emp.save();
    res.status(201).json(emp);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const id = req.params.id;
    const emp = await Employee.findOneAndUpdate(
      { $or: [ { employee_id: id }, isObjectId(id) ? { _id: id } : null ].filter(Boolean) },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json(emp);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const id = req.params.id;
    const emp = await Employee.findOneAndDelete(
      { $or: [ { employee_id: id }, isObjectId(id) ? { _id: id } : null ].filter(Boolean) }
    );
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  } catch (err) { next(err); }
};
