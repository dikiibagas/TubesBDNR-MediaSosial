// Backup alternatif (mongodump tidak terpasang): ekspor tiap collection ke EJSON di ../backup/
const fs = require('fs'); const path = require('path');
const { EJSON } = require('bson');
const { connect, disconnect } = require('../db');
(async () => {
  const db = (await connect()).db;
  const dir = path.join(__dirname, '../../../backup/nusantara_connect');
  fs.mkdirSync(dir, { recursive: true });
  for (const name of ['users', 'posts', 'comments', 'follows', 'notifications']) {
    const docs = await db.collection(name).find().toArray();
    fs.writeFileSync(path.join(dir, `${name}.json`), EJSON.stringify(docs, { relaxed: false }, 2));
    console.log(name, docs.length);
  }
  await disconnect();
})();
