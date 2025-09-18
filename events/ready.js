const { Events, ActivityType } = require("discord.js");

module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    console.log(`✅ Connecté en tant que ${client.user.tag}`);

    client.user.setPresence({
      activities: [{
        name: "izoxXmielle",
        type: ActivityType.Streaming,
        url: "https://twitch.tv/izox"
      }],
      status: "online"
    });
  }
};
