const Reading = require('../models/reading');

module.exports = (id, data) => Reading.findByIdAndUpdate(id, data, {
  returnDocument: 'after',
  runValidators: true
});
