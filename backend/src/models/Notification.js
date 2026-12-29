const mongoose = require('mongoose');
const { Schema } = mongoose;

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const notificationSchema = new Schema(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['follow', 'like', 'comment', 'share'], required: true },
    message: { type: String, default: '' },
    reference: {
      model: { type: String, enum: ['User', 'Post', 'Comment', null], default: null },
      id: { type: Schema.Types.ObjectId, default: null }
    },
    isRead: { type: Boolean, default: false },
    expiresAt: { type: Date }
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'notifications' }
);

// expiresAt default = createdAt + 30 hari
notificationSchema.pre('validate', function () {
  if (!this.expiresAt) {
    const base = this.createdAt || new Date();
    this.expiresAt = new Date(base.getTime() + THIRTY_DAYS_MS);
  }
});

notificationSchema.index({ recipientId: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL

module.exports = mongoose.model('Notification', notificationSchema);
