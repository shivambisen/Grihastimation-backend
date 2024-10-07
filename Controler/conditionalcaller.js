const { estimate_G } = require('./G');
const { estimate_G_1 } = require('./G+1');
const { estimate_G_2 } = require('./G+2');
const { estimate_G_3 } = require('./G+3');

const ConditionalCaller = (req, res) => {
  let count = 0;

  const keepBackendAlive = async() => {
    setInterval(() => {
      count++;
      console.log(`Keeping backend alive: count = ${count}`);
      
    }, 120000); 
  };

  keepBackendAlive();
  const storey = req.body.storey;

  if (storey === 'Single Storey') {
    estimate_G(req, res);
  } else if (storey === 'Double Storey') {
    estimate_G_1(req, res);
  } else if (storey === 'Triple Storey') {
    estimate_G_2(req, res);
  } else if (storey === 'Four Storey') {
    estimate_G_3(req, res);
  } else {
    res.status(404).json({ error: 'Storey not found' });
  }
};

module.exports = {
  ConditionalCaller
};
