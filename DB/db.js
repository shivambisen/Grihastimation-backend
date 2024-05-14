const mongoose = require('mongoose');

const EntrySchema = new mongoose.Schema({
  city:String,
  costindex:Number
});

const Cost_index = mongoose.model('Entry',EntrySchema)

module.exports = {
  Cost_index
}