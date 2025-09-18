const { Events, EmbedBuilder } = require("discord.js");
const xpUtils = require("../utils/xpMongo");

module.exports = (client) => {
  const speakingUsers = new Map(); // Pour XP vocal par minute

  // ---- XP par message ----
  client.on(Events.MessageCreate, async (message) => {
    if (!message.guild || message.author.bot) return;

    const guildId = message.guild.id;
    const userId = message.author.id;

    const enabled = await xpUtils.isEnabled(guildId);
    if (!enabled) return;

    const newXP = await xpUtils.addXP(guildId, userId, 10);
    const newLevel = xpUtils.getLevel(newXP);
    const oldLevel = xpUtils.getLevel(newXP - 10);

    if (newLevel > oldLevel) {
      // Tu peux stocker rewardChannel dans GuildSettings plus tard
      const channel = message.channel; // par défaut, on envoie dans le salon du message
      const embed = new EmbedBuilder()
        .setColor(0x9B59B6)
        .setTitle("🎉 Level Up !")
        .setDescription(`${message.author} est maintenant niveau **${newLevel}** !`)
        .setThumbnail(message.author.displayAvatarURL())
        .setTimestamp();
      channel.send({ embeds: [embed] }).catch(() => {});
    }
  });

  // ---- XP vocal ----
  client.on(Events.VoiceStateUpdate, async (oldState, newState) => {
    const guildId = newState.guild.id;
    const enabled = await xpUtils.isEnabled(guildId);
    if (!enabled) return;

    if (newState.member.user.bot) return;

    if ((oldState.channelId && !newState.channelId) || newState.channel?.name?.toLowerCase().includes("afk")) {
      speakingUsers.delete(newState.id);
      return;
    }

    if (newState.channelId && !speakingUsers.has(newState.id)) {
      speakingUsers.set(newState.id, Date.now());
    }
  });

  // ---- Intervalle pour XP vocal ----
  setInterval(async () => {
    for (const [userId, start] of speakingUsers.entries()) {
      const member = client.users.cache.get(userId);
      if (!member) continue;

      const guilds = client.guilds.cache.filter(g => g.members.cache.has(userId));
      for (const guild of guilds.values()) {
        const guildId = guild.id;
        const memberGuild = guild.members.cache.get(userId);

        // Tu peux ajouter afkChannels dans GuildSettings plus tard
        if (memberGuild.voice.channel?.name?.toLowerCase().includes("afk")) continue;

        const newXP = await xpUtils.addXP(guildId, userId, 30);
        const newLevel = xpUtils.getLevel(newXP);
        const oldLevel = xpUtils.getLevel(newXP - 30);

        if (newLevel > oldLevel) {
          const channel = memberGuild.voice.channel || guild.systemChannel;
          if (channel) {
            const embed = new EmbedBuilder()
              .setColor(0x9B59B6)
              .setTitle("🎉 Level Up !")
              .setDescription(`${memberGuild} est maintenant niveau **${newLevel}** !`)
              .setThumbnail(memberGuild.user.displayAvatarURL())
              .setTimestamp();
            channel.send({ embeds: [embed] }).catch(() => {});
          }
        }
      }
    }
  }, 60000); // toutes les minutes
};
