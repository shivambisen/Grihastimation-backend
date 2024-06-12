const express = require('express')
const app = express()
const bodyParser = require('body-parser');
const rates = require('./rates');
const {Cost_index} = require('../DB/db')


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));



const estimate_G_1 = async (req, res) => {
    try {
      var {city,area,unit} = req.body;

      
    if (unit !== 'sqm') {
      area *= 0.092903; // Convert to square meters if needed
    }
     
  
      // Fetch the cost index for the specified city
      const cityData = await Cost_index.findOne({ city });
  
      if (!cityData) {
        return res.status(404).json({ error: 'City not found' });
      }

    //   res.json({cityData})
  
      const costindex = cityData.costindex; // Correctly fetching the cost index from cityData
      const inflate = 1.5 + ((costindex - 107) / 107);
  
      // ######### Material ############
      const Cement = (0.145*area + 0.54) * rates.Cement * inflate;
      let Sand = 2.1*(0.376 * area - 5.6) * rates.Sand * inflate;
      const Brick = (2.15 * area + 63)*100*rates.Brick * inflate;
      const Aggregate_20mm = (0.178 * area - 0.21) * rates.Aggregate_20mm * inflate;
      const Aggregate_40mm = (0.075 * area + 0.78) * rates.Aggregate_40mm * inflate;
      let Steel = (21.97 * area - 305) * rates.Steel * inflate;
      const Brick_aggregate = (0.056 * area - 0.42) * rates.Brick_aggregate * inflate;
      const Lime = (0.073 * area - 0.17) * rates.Lime * inflate;
      const Timber = (0.019 * area + 0.23) * rates.Timber * inflate;
      const Surkhi = (0.026 * area - 0.18) * rates.Surkhi * inflate;
      const Primer = (0.068 * area) * rates.Primer * inflate;
      const Paint = 1.8*(0.108 * area + 0.27) * rates.Paint * inflate;
  
      // ######### Labour ############
      const Mason = (1.355 * area + 26)*1.18 * rates.Mason * inflate;
      const Mazdoor = (4.91 * area + 33)*1.25 * rates.Mazdoor * inflate;
      const Painter = (2.3*0.089 * area) * rates.Painter * inflate;
      const Carpenter = (1.194 * area - 9) * rates.Carpenter * inflate;
      let Blacksmith = (0.274 * area - 4) * rates.Blacksmith * inflate;

      if(area <25){
        // ## area is considered to be 25 as minimum
        Sand = 2.1*(0.376 * 25 - 5.6) * rates.Sand * inflate;
        Steel = (21.97 * 25 - 305) * rates.Steel * inflate;
        Blacksmith = (0.274 * 25 - 4) * rates.Blacksmith * inflate;
      }
  
      const sum_M = Cement + Sand + Brick + Aggregate_20mm + Aggregate_40mm + Steel + Brick_aggregate +Lime+Timber+Surkhi + Primer + Paint
      const sum_L = Mason + Mazdoor + Painter + Carpenter + Blacksmith;
      const sum_ML = sum_M+sum_L
  
      const water_supply = sum_ML * 0.05;
      const Sanitation = sum_ML * 0.06;
      const Electrification = sum_ML * 0.09;
      const Electric_fitting = sum_ML * 0.03;
      const B_wall_Street_improvement = sum_ML * 0.03;
      
      
      const sum_U = water_supply + Sanitation + Electrification + Electric_fitting + B_wall_Street_improvement;

      const sum_MLU = sum_ML + sum_U

      

      let Tools_Equp = sum_MLU * 0.015; //if mlu>1000000(pending)

      if(sum_MLU < 1000000){
         Tools_Equp = 0;
      }

      const Work_Charge =  sum_MLU * 0.025 //cont_profit
      
      const sum_E = Tools_Equp + Work_Charge;
      const sum_MLUE = sum_MLU + sum_E;
      


      const sum_Mis = sum_MLUE*0.05 ;

      // this is the distributon cost which excludes utilitu aso we need to calculate everything without it
      const sum_D = sum_MLUE -sum_U+sum_Mis; 

      const sum_Total = sum_MLUE + sum_Mis;
      // const sum_Totel = Math.round(sum_Total, 2);

      const Material = {Cement: Math.round(Cement), Sand: Math.round(Sand), Brick: Math.round(Brick), Aggregate_20mm: Math.round(Aggregate_20mm), Aggregate_40mm: Math.round(Aggregate_40mm), Steel: Math.round(Steel), Brick_aggregate: Math.round(Brick_aggregate), Lime: Math.round(Lime), Timber: Math.round(Timber), Surkhi: Math.round(Surkhi), Primer: Math.round(Primer), Paint: Math.round(Paint),Total:Math.round(sum_M)};
      const Labour = {Mason: Math.round(Mason), Mazdoor: Math.round(Mazdoor), Painter: Math.round(Painter), Carpenter: Math.round(Carpenter), Blacksmith: Math.round(Blacksmith),Total:Math.round(sum_L),};
      const Utility = {Water_supply: Math.round(water_supply), Sanitation: Math.round(Sanitation), Electrification: Math.round(Electrification), Electric_fitting: Math.round(Electric_fitting),Boundary_Wall_Street_and_Site_Improvement:Math.round(B_wall_Street_improvement),Total:Math.round(sum_U)};
      const Miscellaneous = {Charges: Math.round(sum_Mis),Total:Math.round(sum_Mis)};
      const Other_Expanses = {Tools_and_Equipments: Math.round(Tools_Equp), Work_Charge: Math.round(Work_Charge),Total:Math.round(sum_E)};

      const Distribution = {Foundation_plinth: Math.round(sum_D*0.18),BrickWork:Math.round(sum_D*0.23), RCC:Math.round(sum_D*0.065) , Roofing:Math.round(sum_D*0.21) , Flooring:Math.round(sum_D*0.055), Door_Window:Math.round(sum_D*0.19) , Plastering:Math.round(sum_D*0.07)};
 
      const Response = { total: Math.round(sum_Total) ,Material:Material, Labour:Labour , Utility : Utility,Other_Expanses:Other_Expanses ,Miscellaneous:Miscellaneous ,Distribution:Distribution  }
      


  
      res.json(Response);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };

 
  module.exports = {
    estimate_G_1
  };