// Seed ulang (idempotent): menghapus isi 5 collection lalu mengisi dummy data deterministik.
const bcrypt = require('bcryptjs');
const ObjectId = require('mongoose').Types.ObjectId;
const { connect, disconnect } = require('../db');
const { User, Post, Comment, Follow, Notification } = require('../schemas');

// PRNG deterministik
let s = 20260101;
const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[ri(0, arr.length - 1)];

const HOUR = 3600 * 1000;
const now = Date.now();

const CITIES = [
  ['Jakarta', 106.8456, -6.2088], ['Bandung', 107.6191, -6.9175], ['Surabaya', 112.7521, -7.2575],
  ['Yogyakarta', 110.3695, -7.7956], ['Medan', 98.6722, 3.5952], ['Makassar', 119.4327, -5.1477],
  ['Denpasar', 115.2167, -8.65], ['Semarang', 110.4203, -6.9667], ['Palembang', 104.7458, -2.9761],
  ['Balikpapan', 116.8312, -1.2379]
];
const TAGS = ['kuliner', 'wisata', 'budaya', 'batik', 'musik', 'nusantara', 'pantai', 'gunung', 'fotografi', 'kopi', 'teknologi', 'olahraga', 'seni', 'tradisi', 'travel'];
const PHRASES = ['Menikmati suasana', 'Hari ini aku mencoba', 'Rekomendasi tempat', 'Keindahan alam', 'Festival budaya yang meriah di', 'Makanan khas', 'Jalan-jalan santai di'];
const NAMES = ['Budi Santoso', 'Siti Aminah', 'Agus Pratama', 'Dewi Lestari', 'Rizky Ramadhan', 'Putri Anggraini', 'Eko Prasetyo', 'Ayu Wulandari', 'Fajar Nugroho', 'Intan Permata',
  'Hendra Wijaya', 'Maya Sari', 'Dimas Saputra', 'Rina Marlina', 'Bagus Setiawan', 'Nur Hidayah', 'Andi Firmansyah', 'Lia Kartika', 'Yoga Pranata', 'Sekar Ayu'];

async function main() {
  await connect();
  await Promise.all([User, Post, Comment, Follow, Notification].map((m) => m.deleteMany({})));
  await Promise.all([User, Post, Comment, Follow, Notification].map((m) => m.syncIndexes()));

  // USERS (20)
  const passwordHash = await bcrypt.hash('password123', 10);
  const users = await User.insertMany(
    NAMES.map((n, i) => ({
      username: n.toLowerCase().replace(/\s+/g, '_'),
      email: `${n.toLowerCase().replace(/\s+/g, '.')}@nusantara.id`,
      password: passwordHash,
      profile: { fullName: n, bio: `Halo, saya ${n} dari Nusantara.`, profilePicture: `https://i.pravatar.cc/150?img=${i + 1}` },
      createdAt: new Date(now - ri(30, 90) * 24 * HOUR)
    }))
  );

  // POSTS (50) - 6 spam/judol
  const postDocs = [];
  for (let i = 0; i < 50; i++) {
    const city = pick(CITIES);
    const tags = [...new Set([pick(TAGS), pick(TAGS)])];
    let content;
    if (i % 9 === 0 && i < 54) { tags.push('spam'); content = `Klik link ini sekarang! #spam #promo`; }
    else if (i % 9 === 4) { tags.push('judol'); content = `Menang besar hari ini #judol #gacor`; }
    else content = `${pick(PHRASES)} ${city[0]} ${tags.map((t) => '#' + t).join(' ')}`;
    const createdAt = new Date(now - (i < 30 ? ri(1, 23) * HOUR : ri(25, 240) * HOUR) - ri(0, 59) * 60000);
    postDocs.push({
      userId: pick(users)._id, content, hashtags: tags,
      media: rnd() > 0.4 ? [{ url: `https://picsum.photos/seed/nc${i}/800/600`, type: 'image' }] : [],
      location: { type: 'Point', coordinates: [city[1] + (rnd() - 0.5) * 0.1, city[2] + (rnd() - 0.5) * 0.1] },
      stats: { likes: ri(0, 200), comments: 0, shares: ri(0, 40) },
      createdAt
    });
  }
  const posts = await Post.insertMany(postDocs);

  // COMMENTS (150)
  const COMMENT_TEXT = ['Keren banget!', 'Wah mantap, jadi pengen ke sana', 'Terima kasih sudah berbagi', 'Foto yang bagus', 'Aku setuju!', 'Salam dari Jawa', 'Kapan-kapan ke sana ah', 'Indonesia memang indah'];
  const commentDocs = [];
  for (let i = 0; i < 150; i++) {
    const p = i < 50 ? posts[i] : pick(posts);
    const u = pick(users);
    const createdAt = new Date(p.createdAt.getTime() + ri(1, 600) * 60000);
    commentDocs.push({ postId: p._id, userId: u._id, username: u.username, text: pick(COMMENT_TEXT), createdAt, updatedAt: createdAt });
  }
  const comments = await Comment.insertMany(commentDocs);

  // sinkron recentComments & stats.comments
  const byPost = new Map();
  comments.forEach((c) => { const k = String(c.postId); (byPost.get(k) || byPost.set(k, []).get(k)).push(c); });
  await Post.bulkWrite(
    [...byPost.entries()].map(([pid, list]) => {
      list.sort((a, b) => b.createdAt - a.createdAt);
      return {
        updateOne: {
          filter: { _id: new ObjectId(pid) },
          update: {
            $set: {
              'stats.comments': list.length,
              recentComments: list.slice(0, 3).map((c) => ({ commentId: c._id, userId: c.userId, username: c.username, text: c.text, createdAt: c.createdAt }))
            }
          }
        }
      };
    }),
    { timestamps: false }
  );

  // FOLLOWS (100) unik, tanpa self-follow
  const seen = new Set();
  const followDocs = [];
  while (followDocs.length < 100) {
    const a = pick(users)._id, b = pick(users)._id;
    const key = `${a}-${b}`;
    if (a.equals(b) || seen.has(key)) continue;
    seen.add(key);
    followDocs.push({ followerId: a, followingId: b, createdAt: new Date(now - ri(1, 60) * 24 * HOUR) });
  }
  await Follow.insertMany(followDocs);

  // sinkron users.stats
  const fol = await Follow.aggregate([{ $group: { _id: '$followerId', n: { $sum: 1 } } }]);
  const fing = await Follow.aggregate([{ $group: { _id: '$followingId', n: { $sum: 1 } } }]);
  const pc = await Post.aggregate([{ $group: { _id: '$userId', n: { $sum: 1 } } }]);
  const m = (arr) => new Map(arr.map((x) => [String(x._id), x.n]));
  const [mFollowing, mFollowers, mPosts] = [m(fol), m(fing), m(pc)];
  await User.bulkWrite(users.map((u) => ({
    updateOne: { filter: { _id: u._id }, update: { $set: {
      'stats.following': mFollowing.get(String(u._id)) || 0,
      'stats.followers': mFollowers.get(String(u._id)) || 0,
      'stats.posts': mPosts.get(String(u._id)) || 0 } } }
  })), { timestamps: false });

  // NOTIFICATIONS (100)
  const types = ['follow', 'like', 'comment', 'share'];
  const notifDocs = [];
  for (let i = 0; i < 100; i++) {
    const type = pick(types);
    const sender = pick(users);
    let recipient = pick(users);
    while (recipient._id.equals(sender._id)) recipient = pick(users);
    const post = pick(posts);
    const createdAt = new Date(now - ri(0, 10 * 24) * HOUR);
    const ref = type === 'follow' ? { model: 'User', id: sender._id } : { model: 'Post', id: post._id };
    const msg = { follow: 'mulai mengikuti Anda', like: 'menyukai postingan Anda', comment: 'mengomentari postingan Anda', share: 'membagikan postingan Anda' }[type];
    notifDocs.push({ recipientId: recipient._id, senderId: sender._id, type, message: `${sender.username} ${msg}`, reference: ref, isRead: rnd() > 0.6, createdAt, expiresAt: new Date(createdAt.getTime() + 30 * 24 * HOUR) });
  }
  await Notification.insertMany(notifDocs);

  // VERIFIKASI
  const counts = {
    users: await User.countDocuments(), posts: await Post.countDocuments(), comments: await Comment.countDocuments(),
    follows: await Follow.countDocuments(), notifications: await Notification.countDocuments()
  };
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(counts, 'TOTAL =', total);
  const orphanComments = await Comment.aggregate([{ $lookup: { from: 'posts', localField: 'postId', foreignField: '_id', as: 'p' } }, { $match: { p: { $size: 0 } } }, { $count: 'n' }]);
  const orphanFollows = await Follow.aggregate([{ $lookup: { from: 'users', localField: 'followingId', foreignField: '_id', as: 'u' } }, { $match: { u: { $size: 0 } } }, { $count: 'n' }]);
  console.log('Orphan comments:', orphanComments[0]?.n || 0, '| Orphan follows:', orphanFollows[0]?.n || 0);
  console.log('Spam/judol posts:', await Post.countDocuments({ hashtags: { $in: ['spam', 'judol'] } }));
  if (total < 420) throw new Error('Total dokumen < 420');
  await disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
