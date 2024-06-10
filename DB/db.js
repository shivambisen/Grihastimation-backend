const mongoose = require('mongoose');

const EntrySchema = new mongoose.Schema({
  city:String,
  costindex:Number
},
{
  collection:'Cost_index'
}
);

const Cost_index = mongoose.model('Cost_index',EntrySchema)

module.exports = {
  Cost_index
}