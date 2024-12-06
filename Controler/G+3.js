const express = require('express')
const app = express()
const bodyParser = require('body-parser');
const rates = require('./rates');
const {Cost_index} = require('../DB/db')


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));



const estimate_G_3 = async (req, res) => {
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
      const inflate = 1.6 + ((costindex - 107) / 107);
  
       // ######### Material ############
    const Cement = (0.182 * area - 0.35) * rates.Cement * inflate;
    let Sand = 2.5*(0.361 * area - 0.38) * rates.Sand * inflate;
    const Brick = (2.46 * area ) * 100 * rates.Brick * inflate;
    const Aggregate_20mm = (0.295 * area - 0.75) * rates.Aggregate_20mm * inflate;
    const Aggregate_40mm = ((0.0001 * area * area) + 0.0027 * area + 0.45) * rates.Aggregate_40mm * inflate;
    let Steel = (39.4 * area ) * rates.Steel * inflate;
    const Brick_aggregate = (0.021 * area + 0.01) * rates.Brick_aggregate * inflate;
    const Lime = (0.063 * area - 0.08) * rates.Lime * inflate;
    const Timber = (0.02 * area + 0.11) * rates.Timber * inflate;
    const Surkhi = (0.01 * area) * rates.Surkhi * inflate;
    const Primer = (0.061 * area + 0.56) * rates.Primer * inflate;
    const Paint = 2.2*(0.085 * area + 1.93) * rates.Paint * inflate;
  
       // ######### Labour ############
    const Mason = (1.67 * area - 2) * rates.Mason * inflate;
    const Mazdoor = (5.49 * area - 9.2) * rates.Mazdoor * inflate;
    const Painter = (2.8*0.09 * area) * rates.Painter * inflate;
    const Carpenter = (1.61 * area) * rates.Carpenter * inflate;
    let Blacksmith = ( 0.437 * area) * rates.Blacksmith * inflate;

     // ############## SubStructure ###############
     const Sub_Cement = (0.0204 * area - 0.014) * rates.Cement * inflate;
     const Sub_Sand = (0.036 * area) * rates.Sand * inflate;
     const Sub_Steel = ( 4.51 * area ) * rates.Steel * inflate;
     const Sub_Aggregate_20mm = (0.071 * area - 0.01) * rates.Aggregate_20mm * inflate;

     
    const Sub_Mason = (0.023 * area) * rates.Mason * inflate;
    const Sub_Mazdoor = (0.343 * area) * rates.Mazdoor * inflate;
    const Sub_Carpenter = (0.05 * area) * rates.Carpenter * inflate;
    const Sub_Blacksmith = ( 0.05 * area ) * rates.Blacksmith * inflate;

    
    if(area<35){
       Sand = 2.5*(0.361 * 35 - 0.38) * rates.Sand * inflate;
       Steel = (39.4 * 35 ) * rates.Steel * inflate;
       Blacksmith = ( 0.437 * 35) * rates.Blacksmith * inflate;


    }

    const sum_M = Cement + Sand + Brick + Aggregate_20mm + Aggregate_40mm + Steel + Brick_aggregate + Lime + Timber + Surkhi + Primer + Paint + Sub_Cement + Sub_Sand + Sub_Steel + Sub_Aggregate_20mm ;
    const sum_L = Mason + Mazdoor + Painter + Carpenter + Blacksmith + Sub_Mason + Sub_Mazdoor + Sub_Carpenter + Sub_Blacksmith;

    const sum_ML = sum_M + sum_L;
    
    const water_supply = sum_ML * 0.05;
    const Sanitation = sum_ML * 0.06;
    const Electrification = sum_ML * 0.09;
    const Electric_fitting = sum_ML * 0.03;
    const B_wall_Street_improvement = sum_ML * 0.03;

 

    const sum_U = water_supply + Sanitation + Electrification + Electric_fitting + B_wall_Street_improvement;

    const sum_MLU = sum_ML + sum_U

    let Tools_Equp = sum_MLU * 0.015; 
    if(sum_MLU < 1000000){
       Tools_Equp = 0;
    }
    

      const Work_Charge =  sum_MLU * 0.025 //cont_profit

      const sum_E  = Tools_Equp+Work_Charge;
      
      const sum_MLUE = sum_MLU + sum_E;


      const sum_Mis = sum_MLUE*0.05 ;

      // this is the distributon cost which excludes utilitu aso we need to calculate everything without it
      const sum_D = sum_MLUE -sum_U+sum_Mis;

      const sum_Total = sum_MLUE + sum_Mis;

      const Material = {Cement: Math.round(Cement+Sub_Cement), Sand: Math.round(Sand+Sub_Sand), Brick: Math.round(Brick), Aggregate_20mm: Math.round(Aggregate_20mm+Sub_Aggregate_20mm), Aggregate_40mm: Math.round(Aggregate_40mm), Steel: Math.round(Steel+Sub_Steel), Brick_aggregate: Math.round(Brick_aggregate), Lime: Math.round(Lime), Timber: Math.round(Timber), Surkhi: Math.round(Surkhi), Primer: Math.round(Primer), Paint: Math.round(Paint),Total:Math.round(sum_M)};
      const Labour = {Mason: Math.round(Mason+Sub_Mason), Mazdoor: Math.round(Mazdoor+Sub_Mazdoor), Painter: Math.round(Painter), Carpenter: Math.round(Carpenter+Sub_Carpenter), Blacksmith: Math.round(Blacksmith+Sub_Blacksmith),Total:Math.round(sum_L),};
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
    estimate_G_3
  };