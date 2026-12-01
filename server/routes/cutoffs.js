const { buildCatalogRouter } = require('./_catalogRouterFactory');
module.exports = buildCatalogRouter('cutoffs', { selectQuery: '*, colleges(name), branches(name)' });
