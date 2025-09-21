require("dotenv").config();
const express = require("express");
const { Client, GatewayIntentBits, Collection, Events } = require("discord.js");
const path = require("path");
const fs = require("fs");
const connectDB = require("./database");

// 🌐 Keep-alive server pour Replit
const app = express();
app.get("/", (req, res) => res.send("Bot is alive!"));
app.listen(3000, () => console.log("🌐 Keep-alive server running"));

// 🤖 Initialisation du bot Discord
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
  ],
});

client.commands = new Collection();
client.addLog = require("./utils/addLog");

// 📦 Chargement des commandes
const commandDirs = [path.join(__dirname, "src", "commands"), path.join(__dirname, "commands")];
for (const dir of commandDirs) {
  if (fs.existsSync(dir)) {
    const commandFiles = fs.readdirSync(dir).filter(f => f.endsWith(".js"));
    for (const file of commandFiles) {
      const command = require(path.join(dir, file));
      if (command.data && command.execute) client.commands.set(command.data.name, command);
      else console.warn(`[WARNING] La commande ${file} est invalide.`);
    }
  }
}

// 📥 Chargement automatique des events via handler
const loaderPath = path.join(__dirname, "handler", "eventLoader.js");
if (fs.existsSync(loaderPath)) {
  require(loaderPath)(client);
} else {
  console.warn("[WARNING] eventLoader.js introuvable !");
}

// ⚡ Gestion des commandes slash
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction, client);
  } catch (error) {
    console.error(error);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: "❌ Une erreur est survenue.", ephemeral: true });
    }
  }
});

// 📅 Import de la tâche anniversaire
const birthdayTaskPath = path.join(__dirname, "tasks", "checkBirthdays.js");
const checkBirthdays = fs.existsSync(birthdayTaskPath) ? require(birthdayTaskPath) : null;

const updateStats = require("./tasks/updateStats");
setInterval(() => updateStats(client), 1000 * 60 * 3);

// 🔗 Connexion à MongoDB et lancement du bot
connectDB()
  .then(() => client.login(process.env.TOKEN))
  .then(() => {
    

    // ⏰ Tâche anniversaire
    if (checkBirthdays) {
      console.log("🎂 Tâche anniversaire activée");

      // 🔥 Lancement immédiat au démarrage
      checkBirthdays(client);

      // 🔁 Relance toutes les 24h
      setInterval(() => checkBirthdays(client), 1000 * 60 * 60 * 24);
    } else {
      console.warn("⚠️ Tâche anniversaire non trouvée");
    }
  })
  .catch(err => console.error("❌ Erreur lors du démarrage :", err));
