const ReactionRole = require("../models/ReactionRoles");

module.exports = {
  name: "messageReactionRemove",
  async execute(reaction, user) {
    if (user.bot) return;
    if (!reaction.message.guild) return;

    const rr = await ReactionRole.findOne({ messageId: reaction.message.id });
    if (!rr) return;

    const match = rr.roles.find(r => r.emoji === reaction.emoji.name || r.emoji === reaction.emoji.id);
    if (!match) return;

    const member = reaction.message.guild.members.cache.get(user.id);
    if (!member) return;

    member.roles.remove(match.roleId).catch(console.error);
  }
};
