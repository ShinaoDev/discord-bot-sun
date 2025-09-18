const { EmbedBuilder } = require("discord.js");
const addLog = require("../utils/addLog");

module.exports = {
  name: "messageDelete",
  async execute(message) {
    if (!message.guild || message.author?.bot) return;

    const embed = new EmbedBuilder()
      .setColor("DarkRed")
      .setTitle("🗑️ Message supprimé")
      .setDescription(`**Auteur :** ${message.author.tag}\n**Contenu :** ${message.content || "*vide*"}`)
      .setTimestamp();

    await addLog(message.guild.id, message.client, embed);
  }
};
