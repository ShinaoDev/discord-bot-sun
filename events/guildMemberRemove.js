const { EmbedBuilder } = require("discord.js");
const addLog = require("../utils/addLog");
const GuildConfig = require("../models/GuildConfig");

module.exports = {
  name: "guildMemberRemove",
  async execute(member, client) {
    // 🔔 Log de départ
    const logEmbed = new EmbedBuilder()
      .setColor("Red")
      .setTitle("🚪 Départ")
      .setDescription(`${member.user.tag} a quitté le serveur.`)
      .setThumbnail(member.user.displayAvatarURL())
      .setTimestamp();

    await addLog(member.guild.id, client, logEmbed);

    // 📤 Message d’au revoir
    const config = await GuildConfig.findOne({ guildId: member.guild.id });
    if (config?.goodbyeChannel) {
      const channel = client.channels.cache.get(config.goodbyeChannel);
      if (channel) {
        const goodbyeEmbed = new EmbedBuilder()
          .setColor("DarkRed")
          .setTitle("👋 Au revoir !")
          .setDescription(`**${member.user.tag}** a quitté **${member.guild.name}**.`)
          .setThumbnail(member.user.displayAvatarURL())
          .setFooter({ text: `ID: ${member.id}` })
          .setTimestamp();

        channel.send({ embeds: [goodbyeEmbed] });
      }
    }
  }
};
