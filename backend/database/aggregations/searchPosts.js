const { connect, disconnect } = require('../db');
const { Post } = require('../schemas');

const pipeline = (keyword) => [
  { $match: { $text: { $search: keyword } } },
  { $addFields: { score: { $meta: 'textScore' } } },
  { $sort: { score: -1, createdAt: -1 } },
  { $limit: 20 },
  { $project: { content: 1, hashtags: 1, createdAt: 1, score: 1 } }
];
module.exports = { pipeline, run: (kw) => Post.aggregate(pipeline(kw)) };

if (require.main === module) (async () => {
  await connect();
  const kw = process.argv[2] || 'kuliner';
  console.log(`Search "${kw}":`); console.table((await module.exports.run(kw)).map((p) => ({ content: p.content.slice(0, 50), score: p.score })));
  await disconnect();
})();
