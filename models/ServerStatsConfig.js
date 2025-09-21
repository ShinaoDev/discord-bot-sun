const mongoose = require("mongoose");

module.exports = mongoose.model("ServerStatsConfig", new mongoose.Schema({
  guildId: String,
  ownerId: String,
  channels: {
    online: String,
    total: String,
    boosts: String,
  },
}));
