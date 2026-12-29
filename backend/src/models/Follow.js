const mongoose = require('mongoose');
const { Schema } = mongoose;

const followSchema = new Schema(
  {
    followerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    followingId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'follows' }
);

followSchema.index({ followerId: 1, followingId: 1 }, { unique: true });
followSchema.index({ followingId: 1, followerId: 1 });

followSchema.pre('validate', function () {
  if (this.followerId && this.followingId && this.followerId.equals(this.followingId)) {
    this.invalidate('followingId', 'User cannot follow themselves');
  }
});

module.exports = mongoose.model('Follow', followSchema);
