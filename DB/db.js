const mongoose = require('mongoose');

const EntrySchema = new mongoose.Schema({
  city:String,
  costindex:Number
},{
  collation:'Cost_index'
});

const Cost_index = mongoose.model('Entry',EntrySchema)

module.exports = {
  Cost_index
}