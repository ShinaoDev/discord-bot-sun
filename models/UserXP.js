const mongoose = require("mongoose");

const userXPSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  guildId: { type: String, required: true },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  lastVoiceJoin: { type: Date, default: null }
}, {
  timestamps: true 
});

module.exports = mongoose.model("UserXP", userXPSchema);
