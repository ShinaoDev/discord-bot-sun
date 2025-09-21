const mongoose = require('mongoose');

const ticketConfigSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  staffRoleId: { type: String, required: true },
  categoryId: { type: String, required: true },
  activatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TicketConfig', ticketConfigSchema);
