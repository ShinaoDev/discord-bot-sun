const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "messageUpdate",
  async execute(oldMsg, newMsg, client) {
    if (!oldMsg.guild || oldMsg.author?.bot) return;
    if (oldMsg.content === newMsg.content) return;

    const embed = new EmbedBuilder()
      .setColor("Orange")
      .setTitle("✏️ Message modifié")
      .setDescription(`**Auteur :** ${oldMsg.author.tag}`)
      .addFields(
        { name: "Avant", value: oldMsg.content || "*vide*" },
        { name: "Après", value: newMsg.content || "*vide*" }
      )
      .setTimestamp();

    await client.addLog(oldMsg.guild.id, client, embed);
  }
};
