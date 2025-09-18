require('dotenv').config();
const { REST, Routes, Client, GatewayIntentBits } = require('discord.js');

const TOKEN = process.env.TOKEN;
const APPLICATION_ID = process.env.CLIENT_ID; // Mets ton ID d'application dans .env

const rest = new REST({ version: '10' }).setToken(TOKEN);
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', async () => {
  console.log(`✅ Connecté en tant que ${client.user.tag}`);
  console.log(`🔍 Purge des commandes sur ${client.guilds.cache.size} serveurs...`);

  for (const guild of client.guilds.cache.values()) {
    try {
      await rest.put(Routes.applicationGuildCommands(APPLICATION_ID, guild.id), { body: [] });
      console.log(`🧹 Commandes GUILD supprimées sur ${guild.name}`);
    } catch (err) {
      console.error(`❌ Erreur sur ${guild.name} (${guild.id}) :`, err);
    }
  }

  try {
    await rest.put(Routes.applicationCommands(APPLICATION_ID), { body: [] });
    console.log('🧼 Commandes GLOBAL supprimées.');
  } catch (err) {
    console.error('❌ Erreur lors de la purge GLOBAL :', err);
  }

  console.log("🎉 Purge terminée !");
  process.exit(0);
});

client.login(TOKEN);
