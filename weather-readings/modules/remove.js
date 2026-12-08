const Reading = require('../models/reading');

module.exports = (id) => Reading.findByIdAndDelete(id);
