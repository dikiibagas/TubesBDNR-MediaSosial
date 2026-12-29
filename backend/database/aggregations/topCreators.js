const { connect, disconnect } = require('../db');
const { Post } = require('../schemas');

// score = likes*1 + comments*2 + shares*3
const pipeline = () => [
  { $group: { _id: '$userId', totalPosts: { $sum: 1 },
      score: { $sum: { $add: [{ $multiply: ['$stats.likes', 1] }, { $multiply: ['$stats.comments', 2] }, { $multiply: ['$stats.shares', 3] }] } } } },
  { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
  { $unwind: '$user' },
  { $sort: { score: -1 } },
  { $limit: 5 },
  { $project: { _id: 1, username: '$user.username', fullName: '$user.profile.fullName', totalPosts: 1, score: 1 } }
];
module.exports = { pipeline, run: () => Post.aggregate(pipeline()) };

if (require.main === module) (async () => {
  await connect(); console.log('Top Creators:'); console.table(await module.exports.run()); await disconnect();
})();
