const { buildCatalogRouter } = require('./_catalogRouterFactory');
module.exports = buildCatalogRouter('fees', { selectQuery: '*, colleges(name)' });
