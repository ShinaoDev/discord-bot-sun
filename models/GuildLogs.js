const mongoose = require("mongoose");

const guildLogsSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  logChannel: { type: String, default: null }
});

module.exports = mongoose.model("GuildLogs", guildLogsSchema);
