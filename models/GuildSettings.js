const mongoose = require('mongoose');

const guildSettingsSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  enabled: { type: Boolean, default: false },
  rewardChannel: { type: String, default: null },
  afkChannels: { type: [String], default: [] }
});

module.exports = mongoose.model('GuildSettings', guildSettingsSchema);
