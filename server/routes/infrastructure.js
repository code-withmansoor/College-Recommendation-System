const { buildCatalogRouter } = require('./_catalogRouterFactory');
module.exports = buildCatalogRouter('infrastructure', { selectQuery: '*, colleges(name)' });
