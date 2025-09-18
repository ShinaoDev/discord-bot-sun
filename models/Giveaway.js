const mongoose = require("mongoose");

const giveawaySchema = new mongoose.Schema({
  messageId: { type: String, required: true, unique: true },
  channelId: { type: String, required: true },
  guildId: { type: String, required: true },
  prize: { type: String, required: true },
  winnerCount: { type: Number, required: true },
  endTime: { type: Date, required: true },
  participants: [{ type: String }], // IDs des utilisateurs
  winners: [{ type: String }],      // IDs des gagnants
  ended: { type: Boolean, default: false }
});

module.exports = mongoose.model("Giveaway", giveawaySchema);
