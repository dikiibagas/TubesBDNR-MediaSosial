// Transaksi ACID: insert follows + update stats following/followers + insert notification.
const { connect, disconnect, mongoose } = require('../db');
const { User, Follow, Notification } = require('../schemas');

async function followUser(followerId, followingId) {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const follower = await User.findById(followerId).session(session);
      const target = await User.findById(followingId).session(session);
      if (!follower || !target) throw new Error('User tidak ditemukan');

      await Follow.create([{ followerId, followingId }], { session }); // validasi self-follow & unique
      await User.updateOne({ _id: followerId }, { $inc: { 'stats.following': 1 } }, { session });
      await User.updateOne({ _id: followingId }, { $inc: { 'stats.followers': 1 } }, { session });
      await Notification.create([{
        recipientId: followingId, senderId: followerId, type: 'follow',
        message: `${follower.username} mulai mengikuti Anda`,
        reference: { model: 'User', id: followerId }
      }], { session });
    });
  } finally {
    await session.endSession();
  }
}
module.exports = { followUser };

if (require.main === module) (async () => {
  await connect();
  const users = await User.find().sort({ username: 1 }).lean();
  let a, b;
  for (const x of users) for (const y of users) {
    if (!a && !x._id.equals(y._id) && !(await Follow.exists({ followerId: x._id, followingId: y._id }))) { a = x; b = y; }
  }
  const snap = async () => ({
    a_following: (await User.findById(a._id).lean()).stats.following, b_followers: (await User.findById(b._id).lean()).stats.followers,
    follows: await Follow.countDocuments(), notifications: await Notification.countDocuments()
  });
  console.log(`1) ${a.username} follow ${b.username}`);
  console.log('   sebelum:', await snap());
  await followUser(a._id, b._id);
  console.log('   sesudah (COMMIT):', await snap());

  console.log('2) Duplikat follow -> harus rollback');
  try { await followUser(a._id, b._id); console.log('   ERROR: seharusnya gagal'); } catch (e) { console.log('   gagal sesuai harapan:', e.message.slice(0, 60)); }
  console.log('   state:', await snap());

  console.log('3) Self follow -> harus ditolak');
  try { await followUser(a._id, a._id); console.log('   ERROR: seharusnya gagal'); } catch (e) { console.log('   gagal sesuai harapan:', e.message.slice(0, 60)); }
  console.log('   state:', await snap());
  await disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
