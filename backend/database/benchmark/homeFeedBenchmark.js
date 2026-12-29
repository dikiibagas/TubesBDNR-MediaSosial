// Benchmark Home Feed: explain("executionStats") sebelum vs sesudah compound index {userId:1, createdAt:-1}
// Dataset besar di collection terpisah `posts_bench` agar data utama tidak terganggu.
const fs = require('fs');
const path = require('path');
const { connect, disconnect, mongoose } = require('../db');
const { ObjectId } = mongoose.Types;

const TOTAL = 300000, USERS = 500, FOLLOWING = 25;
let s = 12345; const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);

function summarize(e) {
  const st = e.executionStats;
  const stage = (p) => (p.inputStage ? `${p.stage} -> ${stage(p.inputStage)}` : p.inputStages ? `${p.stage} -> [${p.inputStages.map(stage).join(', ')}]` : p.stage);
  return {
    executionTimeMillis: st.executionTimeMillis, totalDocsExamined: st.totalDocsExamined,
    totalKeysExamined: st.totalKeysExamined, nReturned: st.nReturned, winningPlan: stage(e.queryPlanner.winningPlan),
    _rawWinningPlan: e.queryPlanner.winningPlan
  };
}

(async () => {
  const db = (await connect()).db;
  const col = db.collection('posts_bench');
  await col.drop().catch(() => {});
  const userIds = Array.from({ length: USERS }, () => new ObjectId());
  const now = Date.now();
  console.log(`Menyisipkan ${TOTAL} dokumen ke posts_bench ...`);
  for (let i = 0; i < TOTAL; i += 10000) {
    const batch = [];
    for (let j = 0; j < 10000; j++) {
      const t = new Date(now - Math.floor(rnd() * 90 * 24 * 3600 * 1000));
      batch.push({ userId: userIds[Math.floor(rnd() * USERS)], content: `Post benchmark ${i + j}`, hashtags: ['bench'], stats: { likes: 0, comments: 0, shares: 0 }, createdAt: t, updatedAt: t });
    }
    await col.insertMany(batch, { ordered: false });
  }
  const following = userIds.slice(0, FOLLOWING);
  const query = () => col.find({ userId: { $in: following } }).sort({ createdAt: -1 }).limit(10);

  // BEFORE: hanya index _id
  await col.dropIndexes();
  await query().toArray(); // warm-up
  const before = summarize(await query().explain('executionStats'));

  // AFTER
  await col.createIndex({ userId: 1, createdAt: -1 });
  await query().toArray();
  const after = summarize(await query().explain('executionStats'));

  const keys = ['executionTimeMillis', 'totalDocsExamined', 'totalKeysExamined', 'nReturned', 'winningPlan'];
  console.table(keys.map((k) => ({ metric: k, before: before[k], after: after[k] })));

  const total = await col.countDocuments();
  const md = `# Benchmark Report: Home Feed (explain executionStats)

- Database: nusantara_connect, collection \`posts_bench\` (${total} dokumen, ${USERS} user, user mengikuti ${FOLLOWING} akun)
- Query: \`find({ userId: { $in: [25 id] } }).sort({ createdAt: -1 }).limit(10)\`
- Index uji: \`{ userId: 1, createdAt: -1 }\`
- Tanggal: ${new Date().toISOString()}

| Metrik | Sebelum Index | Sesudah Index |
|---|---|---|
${keys.map((k) => `| ${k} | ${before[k]} | ${after[k]} |`).join('\n')}

## Winning Plan sebelum
\`\`\`json
${JSON.stringify(before._rawWinningPlan, null, 2)}
\`\`\`

## Winning Plan sesudah
\`\`\`json
${JSON.stringify(after._rawWinningPlan, null, 2)}
\`\`\`
`;
  const out = path.join(__dirname, '../../../docs/Benchmark-Report.md');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, md);
  console.log('Laporan ditulis ke', out);
  await col.drop();
  await disconnect();
})().catch((e) => { console.error(e); process.exit(1); });

