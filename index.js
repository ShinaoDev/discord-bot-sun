require('dotenv').config();
const { Client, GatewayIntentBits, Collection, Events, ActivityType } = require('discord.js');
const fs = require('fs');
const path = require('path');
const connectDB = require('./database');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.commands = new Collection();
client.addLog = require('./utils/addLog'); // 🔥 Ajout de la fonction de log

// 📦 Chargement des commandes
const commandDirs = [
  path.join(__dirname, 'src', 'commands'),
  path.join(__dirname, 'commands')
];

for (const dir of commandDirs) {
  if (fs.existsSync(dir)) {
    const commandFiles = fs.readdirSync(dir).filter(file => file.endsWith('.js'));
    for (const file of commandFiles) {
      const command = require(path.join(dir, file));
      if (command.data && command.execute) {
        client.commands.set(command.data.name, command);
      } else {
        console.warn(`[WARNING] La commande ${file} est invalide.`);
      }
    }
    break;
  }
}

// 📥 Chargement automatique des events
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
  const event = require(path.join(eventsPath, file));
  if (event.name && typeof event.execute === 'function') {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

// ⚡ Gestion des commandes slash
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction, client);
  } catch (error) {
    console.error(error);
    await interaction.reply({ content: '❌ Une erreur est survenue.', ephemeral: true });
  }
});

connectDB();
client.login(process.env.TOKEN);
