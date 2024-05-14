const express = require('express');
const bodyParser = require('body-parser');
const { estimate_G } = require('./Controler/G');
const mongoose = require('mongoose');

const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Route
app.post('/getprice', estimate_G);

// Connect to MongoDB
mongoose.connect('mongodb+srv://shivambisrn16:StarLight123@cluster0.zetevyn.mongodb.net/', {
  dbName: 'Estimator'
})
.then(() => {
  console.log('Connected to MongoDB');
})
.catch(err => {
  console.error('Error connecting to MongoDB', err);
});

// Start the server
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
