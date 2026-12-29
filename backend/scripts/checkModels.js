const User = require('../src/models/User');
const Post = require('../src/models/Post');
const Comment = require('../src/models/Comment');
const Follow = require('../src/models/Follow');
const Notification = require('../src/models/Notification');

console.log('================================');
console.log('NUSANTARA CONNECT MODEL CHECK');
console.log('================================');

const models = [
  User,
  Post,
  Comment,
  Follow,
  Notification
];

models.forEach((model) => {
  console.log(`Collection: ${model.collection.name}`);
  console.log(`Model: ${model.modelName}`);
  console.log('-------------------------------');
});

console.log('All models loaded successfully!');