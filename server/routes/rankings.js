const { buildCatalogRouter } = require('./_catalogRouterFactory');
module.exports = buildCatalogRouter('rankings', { selectQuery: '*, colleges(name)' });
