const Birthday = require("../models/Birthday");
const { EmbedBuilder } = require("discord.js");

module.exports = async (client) => {
  const today = new Date();
  const formatted = `${String(today.getDate()).padStart(2, "0")}-${String(today.getMonth() + 1).padStart(2, "0")}`;

  const birthdays = await Birthday.find({ date: formatted });

  for (const entry of birthdays) {
    const guild = client.guilds.cache.get(entry.guildId);
    if (!guild) continue;

    const channel = guild.channels.cache.get(entry.channelId)
      || await guild.channels.fetch(entry.channelId).catch(() => null);
    if (!channel || !channel.permissionsFor(client.user)?.has("SendMessages")) continue;

    const member = await guild.members.fetch(entry.userId).catch(() => null);
    if (!member) continue;

    const embed = new EmbedBuilder()
      .setColor("Gold")
      .setTitle("🎂 Joyeux Anniversaire !")
      .setDescription(`Aujourd'hui, c'est l'anniversaire de ${member} !\nSouhaitez-lui plein de bonheur 🥳`)
      .setThumbnail(member.displayAvatarURL())
      .setFooter({ text: `Serveur : ${guild.name}`, iconURL: guild.iconURL() })
      .setTimestamp();

    channel.send({ embeds: [embed] });
  }
};
