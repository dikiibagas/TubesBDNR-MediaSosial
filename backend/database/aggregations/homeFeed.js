const { connect, disconnect } = require('../db');
const { Post, Follow } = require('../schemas');

// Home Feed: 10 postingan terbaru dari user yang diikuti
const pipeline = (followingIds, limit = 10) => [
  { $match: { userId: { $in: followingIds } } },
  { $sort: { createdAt: -1 } },
  { $limit: limit },
  { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'author', pipeline: [{ $project: { username: 1, 'profile.fullName': 1, 'profile.profilePicture': 1 } }] } },
  { $unwind: '$author' }
];
async function run(userId) {
  const ids = await Follow.distinct('followingId', { followerId: userId });
  return Post.aggregate(pipeline(ids));
}
module.exports = { pipeline, run };

if (require.main === module) (async () => {
  await connect();
  const userId = process.argv[2] || (await Follow.findOne().lean()).followerId;
  const feed = await run(userId);
  console.log(`Home feed user ${userId}: ${feed.length} post`);
  console.table(feed.map((p) => ({ author: p.author.username, content: p.content.slice(0, 40), createdAt: p.createdAt.toISOString() })));
  await disconnect();
})();
