const mongoose = require("mongoose");

const AFKChannelsSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  channels: { type: [String], default: [] } // liste des salons vocaux exclus
});

module.exports = mongoose.model("AFKChannels", AFKChannelsSchema);
