const { EmbedBuilder } = require("discord.js");
const addLog = require("../utils/addLog");
const GuildConfig = require("../models/GuildConfig");

module.exports = {
  name: "guildMemberAdd",
  async execute(member, client) {
    // 🔔 Log d’arrivée
    const logEmbed = new EmbedBuilder()
      .setColor("Green")
      .setTitle("👋 Nouveau membre")
      .setDescription(`${member.user.tag} a rejoint le serveur.`)
      .setThumbnail(member.user.displayAvatarURL())
      .setTimestamp();

    await addLog(member.guild.id, client, logEmbed);

    // 📥 Message de bienvenue
    const config = await GuildConfig.findOne({ guildId: member.guild.id });
    if (config?.welcomeChannel) {
      const channel = client.channels.cache.get(config.welcomeChannel);
      if (channel) {
        const welcomeEmbed = new EmbedBuilder()
          .setColor("Blurple")
          .setTitle("🎉 Bienvenue !")
          .setDescription(`Bienvenue à **${member.user.tag}** dans **${member.guild.name}** !`)
          .setThumbnail(member.user.displayAvatarURL())
          .setFooter({ text: `ID: ${member.id}` })
          .setTimestamp();

        channel.send({ embeds: [welcomeEmbed] });
      }
    }
  }
};
