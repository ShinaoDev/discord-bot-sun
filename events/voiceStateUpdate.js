const { EmbedBuilder } = require("discord.js");
const UserXP = require("../models/UserXP");
const addXP = require("../utils/addXP");
const addLog = require("../utils/addLog");
const GuildConfig = require("../models/GuildConfig");
const GuildSettings = require("../models/GuildSettings");

module.exports = {
  name: "voiceStateUpdate",
  async execute(oldState, newState) {
    const member = newState.member;
    const guildId = newState.guild.id;
    const client = member.client;

    if (member.user.bot) return;

    // 🎯 Vérification si l'XP est activée
    const settings = await GuildSettings.findOne({ guildId });
    if (!settings || settings.enabled === false) {
      return; // XP désactivée → on ne calcule rien
    }

    const joined = !oldState.channelId && newState.channelId;
    const left = oldState.channelId && !newState.channelId;

    // 🔊 Connexion vocale
    if (joined) {
      const joinEmbed = new EmbedBuilder()
        .setColor("Blue")
        .setTitle("🔊 Connexion vocale")
        .setDescription(`${member.user.tag} a rejoint **${newState.channel.name}**`)
        .setThumbnail(member.user.displayAvatarURL())
        .setTimestamp();

      await addLog(guildId, client, joinEmbed);

      await UserXP.findOneAndUpdate(
        { userId: member.id, guildId },
        { $set: { lastVoiceJoin: new Date() } },
        { upsert: true }
      );
    }

    // 🔇 Déconnexion vocale
    if (left) {
      const leaveEmbed = new EmbedBuilder()
        .setColor("DarkBlue")
        .setTitle("🔇 Déconnexion vocale")
        .setDescription(`${member.user.tag} a quitté **${oldState.channel.name}**`)
        .setThumbnail(member.user.displayAvatarURL())
        .setTimestamp();

      await addLog(guildId, client, leaveEmbed);

      const data = await UserXP.findOne({ userId: member.id, guildId });
      if (!data?.lastVoiceJoin) return;

      const now = new Date();
      const durationMs = now - data.lastVoiceJoin;
      const minutes = Math.floor(durationMs / 60000);
      if (minutes < 1) return;

      // 🚫 Vérification salon AFK
      if (settings.afkChannels.includes(oldState.channelId)) {
        return; // pas d’XP si c’est un salon AFK
      }

      // 🎯 Gain XP vocale
      const xpGagné = minutes * 50;
      const levelUp = await addXP(member.id, guildId, xpGagné);

      if (levelUp) {
        const config = await GuildConfig.findOne({ guildId });
        const rewardChannelId = config?.rewardChannel;
        const rewardChannel = client.channels.cache.get(rewardChannelId);

        if (rewardChannel) {
          const levelEmbed = new EmbedBuilder()
            .setColor("Gold")
            .setTitle("📈 Level Up !")
            .setDescription(`🎉 ${member.user} est passé **niveau ${levelUp}** grâce à son activité vocale !`)
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: `Serveur : ${newState.guild.name}`, iconURL: newState.guild.iconURL() })
            .setTimestamp();

          rewardChannel.send({ embeds: [levelEmbed] });
        }
      }

      await UserXP.updateOne(
        { userId: member.id, guildId },
        { $set: { lastVoiceJoin: null } }
      );
    }
  }
};
