// Hapus massal posts & comments yang mengandung #spam / #judol (dalam satu transaksi).
const { connect, disconnect, mongoose } = require('../db');
const { User, Post, Comment } = require('../schemas');

const BAD = ['spam', 'judol'];
const badRegex = /#(spam|judol)\b/i;

async function bulkDeleteSpam() {
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const posts = await Post.find({ $or: [{ hashtags: { $in: BAD } }, { content: badRegex }] }, { _id: 1, userId: 1 }).session(session).lean();
      const postIds = posts.map((p) => p._id);

      const delComments = await Comment.deleteMany({ $or: [{ postId: { $in: postIds } }, { text: badRegex }] }, { session });
      const delPosts = await Post.deleteMany({ _id: { $in: postIds } }, { session });

      const perUser = {};
      posts.forEach((p) => { perUser[p.userId] = (perUser[p.userId] || 0) + 1; });
      if (posts.length) await User.bulkWrite(Object.entries(perUser).map(([id, n]) => ({
        updateOne: { filter: { _id: id }, update: { $inc: { 'stats.posts': -n } } } })), { session });

      result = { postsDeleted: delPosts.deletedCount, commentsDeleted: delComments.deletedCount };
    });
  } finally { await session.endSession(); }
  return result;
}
module.exports = { bulkDeleteSpam };

if (require.main === module) (async () => {
  await connect();
  const before = { posts: await Post.countDocuments(), comments: await Comment.countDocuments(), spamPosts: await Post.countDocuments({ hashtags: { $in: BAD } }) };
  console.log('Sebelum:', before);
  console.log('Hasil  :', await bulkDeleteSpam());
  console.log('Sesudah:', { posts: await Post.countDocuments(), comments: await Comment.countDocuments(), spamPosts: await Post.countDocuments({ hashtags: { $in: BAD } }) });
  await disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
