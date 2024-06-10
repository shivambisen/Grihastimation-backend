const {Cost_index} = require('../DB/db')

const getCity = async(req,res) => {
    try{
        const cities = await Cost_index.find({},'city');
        const cityName = cities.map(city => city.city);
        res.json(cityName);

    } catch(error){
        console.error('Error fetching cities:', error);
        res.status(500).json({ error: 'Internal server error' });
    }

}

module.exports = {
    getCity
}


