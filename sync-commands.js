require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes, Client, GatewayIntentBits } = require('discord.js');

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

const rest = new REST({ version: '10' }).setToken(TOKEN);
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// 📦 Charge toutes les commandes valides
const commands = [];
const commandFiles = fs.readdirSync(path.join(__dirname, 'commands')).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(`./commands/${file}`);
  if (!command.data || typeof command.data.toJSON !== 'function') {
    console.warn(`⚠️ La commande '${file}' est invalide (pas de .data ou .toJSON). Elle est ignorée.`);
    continue;
  }
  commands.push(command.data.toJSON());
}

client.once('ready', async () => {
  console.log(`✅ Connecté en tant que ${client.user.tag}`);
  console.log(`🔍 Synchronisation des commandes sur ${client.guilds.cache.size} serveurs...`);

  for (const guild of client.guilds.cache.values()) {
    try {
      // 🧹 Purge les anciennes commandes
      await rest.put(Routes.applicationGuildCommands(CLIENT_ID, guild.id), { body: [] });
      console.log(`🧼 Anciennes commandes supprimées sur ${guild.name}`);

      // 🚀 Déploie les nouvelles
      await rest.put(Routes.applicationGuildCommands(CLIENT_ID, guild.id), { body: commands });
      console.log(`✅ Commandes déployées sur ${guild.name}`);
    } catch (err) {
      console.error(`❌ Erreur sur ${guild.name} (${guild.id}) :`, err);
    }
  }

  // (Optionnel) Supprime les commandes globales si tu veux tout en local
  try {
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: [] });
    console.log('🧹 Commandes GLOBAL supprimées.');
  } catch (err) {
    console.error('❌ Erreur lors de la purge GLOBAL :', err);
  }

  console.log("🎉 Synchronisation terminée !");
  process.exit(0);
});

client.login(TOKEN);
