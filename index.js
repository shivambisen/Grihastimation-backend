const express = require('express');
const bodyParser = require('body-parser');
const { ConditionalCaller } = require('./Controler/conditionalcaller');
const { getCity } = require('./Controler/getCity');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); 

const app = express();
const port = 3001;

const corsOptions = {
  origin: 'https://www.grihastimation.com/', // Remove trailing slash
  optionsSuccessStatus: 200
};
// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors(corsOptions));

// Route
app.post('/getprice', ConditionalCaller);
app.get('/getcity', getCity);

// Connect to MongoDB
mongoose.connect(process.env.DB, {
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
