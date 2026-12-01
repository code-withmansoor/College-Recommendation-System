const { buildCatalogRouter } = require('./_catalogRouterFactory');
module.exports = buildCatalogRouter('placements', { selectQuery: '*, colleges(name)' });
