const ReactionRole = require("../models/ReactionRoles");

module.exports = {
  name: "messageReactionAdd",
  async execute(reaction, user) {
    if (user.bot) return;
    const rr = await ReactionRole.findOne({ guildId: reaction.message.guild.id, messageId: reaction.message.id });
    if (!rr) return;

    const roleObj = rr.roles.find(r => r.emoji === reaction.emoji.name || r.emoji === reaction.emoji.id);
    if (!roleObj) return;

    const member = await reaction.message.guild.members.fetch(user.id);
    member.roles.add(roleObj.roleId).catch(console.error);
  }
};

module.exportsRemove = {
  name: "messageReactionRemove",
  async execute(reaction, user) {
    if (user.bot) return;
    const rr = await ReactionRole.findOne({ guildId: reaction.message.guild.id, messageId: reaction.message.id });
    if (!rr) return;

    const roleObj = rr.roles.find(r => r.emoji === reaction.emoji.name || r.emoji === reaction.emoji.id);
    if (!roleObj) return;

    const member = await reaction.message.guild.members.fetch(user.id);
    member.roles.remove(roleObj.roleId).catch(console.error);
  }
};
