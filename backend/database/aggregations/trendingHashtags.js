const { connect, disconnect } = require('../db');
const { Post } = require('../schemas');

const pipeline = (since = new Date(Date.now() - 24 * 3600 * 1000)) => [
  { $match: { createdAt: { $gte: since } } },
  { $unwind: '$hashtags' },
  { $group: { _id: '$hashtags', count: { $sum: 1 } } },
  { $sort: { count: -1, _id: 1 } },
  { $limit: 5 }
];
module.exports = { pipeline, run: () => Post.aggregate(pipeline()) };

if (require.main === module) (async () => {
  await connect(); console.log('Trending Hashtags (24 jam):'); console.table(await module.exports.run()); await disconnect();
})();
