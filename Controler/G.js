const express = require('express')
const app = express()
const bodyParser = require('body-parser');
const rates = require('./rates');
const {Cost_index} = require('../DB/db')


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));



const estimate_G = async (req, res) => {
    try {
      const {city,area} = req.body;
      console.log(city)
     
  
      // Fetch the cost index for the specified city
      const cityData = await Cost_index.findOne({ city });
  
      if (!cityData) {
        return res.status(404).json({ error: 'City not found' });
      }

    //   res.json({cityData})
  
      const costindex = cityData.costindex; // Correctly fetching the cost index from cityData
      const inflate = 1 + ((costindex - 107) / 107);
  
      // ######### Material ############
      const Cement = (0.153 * area + 0.57) * rates.Cement * inflate;
      const Sand = (0.47 * area - 7) * rates.Sand * inflate;
      const Brick = (2.26 * area + 66.8) * inflate;
      const Aggregate_20mm = (0.176 * area - 0.21) * rates.Aggregate_20mm * inflate;
      const Aggregate_40mm = (0.145 * area - 1.5) * rates.Aggregate_40mm * inflate;
      const Steel = (21.3 * area - 314) * rates.Steel * inflate;
      const Brick_aggregate = (0.113 * area - 0.83) * rates.Brick_aggregate * inflate;
      const Primer = (0.068 * area) * rates.Primer * inflate;
      const Paint = (0.108 * area + 0.27) * rates.Paint * inflate;
  
      // ######### Labour ############
      const Mason = (1.335 * area + 28) * rates.Mason * inflate;
      const Mazdoor = (4.769 * area + 32) * rates.Mazdoor * inflate;
      const Painter = (0.089 * area) * rates.Painter * inflate;
      const Carpenter = (1.184 * area - 9) * rates.Carpenter * inflate;
      const Blacksmith = (0.269 * area - 4) * rates.Blacksmith * inflate;
  
      const sum_ML = Cement + Sand + Brick + Aggregate_20mm + Aggregate_40mm + Steel + Brick_aggregate + Primer + Paint + Mason + Mazdoor + Painter + Carpenter + Blacksmith;
  
      const water_supply = sum_ML * 0.04;
      const Sanitation = sum_ML * 0.04;
      const Electrification = sum_ML * 0.09;
      const Electric_fan_lighting = sum_ML * 0.03;
      const Tools = sum_ML * 0.015;
  
      const sum_MLU = sum_ML + water_supply + Sanitation + Electrification + Electric_fan_lighting + Tools;
      const sum_Total = sum_MLU + sum_MLU * 0.05;
  
      res.json({ total: sum_Total });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };
  
  module.exports = {
    estimate_G
  };