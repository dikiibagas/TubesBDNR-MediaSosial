const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, lowercase: true, minlength: 3, maxlength: 30 },
    email: { type: String, required: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: false },

    // Embedded
    profile: {
      fullName: { type: String, required: true, trim: true },
      bio: { type: String, default: '', maxlength: 300 },
      profilePicture: { type: String, default: '' }
    },
    stats: {
      followers: { type: Number, default: 0, min: 0 },
      following: { type: Number, default: 0, min: 0 },
      posts: { type: Number, default: 0, min: 0 }
    }
  },
  { timestamps: true, collection: 'users' }
);

userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);
