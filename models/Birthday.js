const mongoose = require("mongoose");

module.exports = mongoose.model("Birthday", new mongoose.Schema({
  userId: String,
  guildId: String,
  date: String, // format "DD-MM"
  channelId: String,
}));
