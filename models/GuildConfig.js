const mongoose = require("mongoose");

const guildConfigSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  welcomeChannel: { type: String, default: null },
  goodbyeChannel: { type: String, default: null },
  rewardChannel: { type: String, default: null } // ✅ Salon XP
});

module.exports = mongoose.model("GuildConfig", guildConfigSchema);
