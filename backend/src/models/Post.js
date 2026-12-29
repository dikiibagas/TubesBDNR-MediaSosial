const mongoose = require('mongoose');
const { Schema } = mongoose;

const recentCommentSchema = new Schema(
  {
    commentId: { type: Schema.Types.ObjectId, ref: 'Comment', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, required: true }
  },
  { _id: false }
);

const postSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, default: '', maxlength: 5000 },
    hashtags: {
      type: [String],
      default: [],
      set: (tags) => tags.map((t) => String(t).replace(/^#/, '').toLowerCase().trim())
    },

    // Embedded
    media: [
      {
        _id: false,
        url: { type: String, required: true },
        type: { type: String, enum: ['image', 'video'], required: true }
      }
    ],
    location: {
      type: { type: String, enum: ['Point'] },
      coordinates: {
        type: [Number],
        validate: {
          validator: (c) =>
            c === undefined || c.length === 0 ||
            (c.length === 2 && c[0] >= -180 && c[0] <= 180 && c[1] >= -90 && c[1] <= 90),
          message: 'location.coordinates must be [longitude, latitude] within valid range'
        }
      }
    },
    stats: {
      likes: { type: Number, default: 0, min: 0 },
      comments: { type: Number, default: 0, min: 0 },
      shares: { type: Number, default: 0, min: 0 }
    },
    recentComments: {
      type: [recentCommentSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 3,
        message: 'Maximum 3 recent comments allowed'
      }
    }
  },
  { timestamps: true, collection: 'posts' }
);

postSchema.index({ userId: 1, createdAt: -1 }); // Home Feed
postSchema.index({ createdAt: -1 });
postSchema.index({ hashtags: 1, createdAt: -1 }); // Trending
postSchema.index({ location: '2dsphere' });
postSchema.index(
  { content: 'text', hashtags: 'text' },
  { name: 'posts_text_search', default_language: 'none', weights: { content: 2, hashtags: 1 } }
);

module.exports = mongoose.model('Post', postSchema);
