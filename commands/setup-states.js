const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const ServerStatsConfig = require("../models/ServerStatsConfig");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("setup-states")
    .setDescription("Crée des salons vocaux avec les stats du serveur")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const guild = interaction.guild;
    const owner = await guild.fetchOwner();

    const everyoneRole = guild.roles.everyone;

    const createChannel = async (name, position) => {
      return await guild.channels.create({
        name,
        type: 2, // vocal
        position,
        permissionOverwrites: [
          {
            id: everyoneRole.id,
            deny: ["Connect", "Speak"], // ❌ interdit de rejoindre
          },
        ],
      });
    };

    const onlineCount = guild.members.cache.filter(m => m.presence?.status === "online").size;
    const totalCount = guild.memberCount;
    const boostCount = guild.premiumSubscriptionCount || 0;

    const ch1 = await createChannel(`🟢 En ligne : ${onlineCount}`, 0);
    const ch2 = await createChannel(`👥 Membres : ${totalCount}`, 1);
    const ch3 = await createChannel(`🚀 Boosts : ${boostCount}`, 2);

    await ServerStatsConfig.findOneAndUpdate(
      { guildId: guild.id },
      {
        guildId: guild.id,
        ownerId: owner.id,
        channels: {
          online: ch1.id,
          total: ch2.id,
          boosts: ch3.id,
        },
      },
      { upsert: true }
    );

    await interaction.reply("✅ Salons vocaux créés et configurés !");
  }
};
