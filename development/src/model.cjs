// Extracted from frozen v0.4.1; engineering behavior retained.
const { profileCurve, profileStations, sectionProfile, model3 } = require('./hull.cjs');
const { defaultKeel, validateKeel, construction4 } = require('./construction.cjs');

function model(d,preview=false){let m=model3(d,preview);m.construction=construction4(d,m);return m}

module.exports = { model };
