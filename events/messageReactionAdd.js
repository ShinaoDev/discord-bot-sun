const ReactionRole = require("../models/ReactionRoles");

module.exports = {
  name: "messageReactionAdd",
  async execute(reaction, user) {
    if (user.bot) return; // Ignore les bots
    if (!reaction.message.guild) return;

    const rr = await ReactionRole.findOne({ messageId: reaction.message.id });
    if (!rr) return;

    // Vérifie quelle réaction correspond à quel rôle
    const match = rr.roles.find(r => r.emoji === reaction.emoji.name || r.emoji === reaction.emoji.id);
    if (!match) return;

    const member = reaction.message.guild.members.cache.get(user.id);
    if (!member) return;

    member.roles.add(match.roleId).catch(console.error);
  }
};
