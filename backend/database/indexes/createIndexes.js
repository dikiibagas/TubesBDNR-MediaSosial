// Menyinkronkan index sesuai schema (drop index lama yang tidak sesuai, buat yang baru).
const { connect, disconnect } = require('../db');
const models = require('../schemas');

(async () => {
  await connect();
  for (const [name, model] of Object.entries(models)) {
    await model.syncIndexes();
    const idx = await model.collection.indexes();
    console.log(`\n[${model.collection.name}]`);
    idx.forEach((i) => console.log('  ', i.name, JSON.stringify(i.key), i.unique ? 'unique' : '', i.expireAfterSeconds !== undefined ? `ttl=${i.expireAfterSeconds}` : ''));
  }
  await disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
