const Reading = require('../models/reading');

function list() {
  return Reading.find().sort({ date: -1, region: 1 }).lean();
}

function find(id) {
  return Reading.findById(id).lean();
}

function minimum(date) {
  const filter = date ? { date } : {};
  return Reading.findOne(filter).sort({ temperature: 1, date: 1, _id: 1 }).lean();
}

module.exports = { list, find, minimum };
