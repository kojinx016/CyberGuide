const axios = require('axios');

(async ()=>{
  try{
    const payload = {
      name: 'CLI Test',
      phone_number: '9998887777',
      incident_date: new Date().toISOString(),
      amount_involved: 1234,
      description: 'Testing submit via CLI',
      crime_type: 'Other',
      risk_level: 'Medium',
      risk_score: 50,
      evidence_status: 'incomplete'
    };
    const res = await axios.post('http://localhost:5000/api/incidents', payload, { headers: { 'Content-Type':'application/json' }});
    console.log('STATUS', res.status);
    console.log(res.data);
  }catch(e){
    if (e.response) {
      console.error('RESPONSE ERROR', e.response.status, e.response.data);
    } else {
      console.error('ERROR', e.message);
    }
    process.exit(1);
  }
})();