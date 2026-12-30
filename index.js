require("dotenv").config();
const fs = require("fs");
const path = require("path");
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

const localesPath = path.join(__dirname, "locales.json");
const configPath = path.join(__dirname, "config.json");

const locales = JSON.parse(fs.readFileSync(localesPath, "utf8"));

function loadConfig() {
  if (!fs.existsSync(configPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch {
    return {};
  }
}

function saveConfig(data) {
  fs.writeFileSync(configPath, JSON.stringify(data, null, 2));
}

function getLang(guildId) {
  const cfg = loadConfig();
  return cfg[guildId]?.lang && locales[cfg[guildId].lang] ? cfg[guildId].lang : "en";
}

const commands = [
  new SlashCommandBuilder()
    .setName("lang")
    .setDescription("Change bot language / Хэл солих")
    .addStringOption((opt) =>
      opt
        .setName("language")
        .setDescription("en or mn")
        .setRequired(true)
        .addChoices(
          { name: "English", value: "en" },
          { name: "Монгол", value: "mn" }
        )
    ),
  new SlashCommandBuilder()
    .setName("setwelcome")
    .setDescription("Set welcome channel / Мэндчилгээний суваг тохируулах")
    .addChannelOption((opt) =>
      opt.setName("channel").setDescription("Target channel").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder()
    .setName("rules")
    .setDescription("Show server rules / Серверийн дүрэм харуулах")
].map((c) => c.toJSON());

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID || "1506512281104814270";
  const guildId = process.env.GUILD_ID;

  if (token && clientId) {
    const rest = new REST({ version: "10" }).setToken(token);
    try {
      if (guildId) {
        await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
      } else {
        await rest.put(Routes.applicationCommands(clientId), { body: commands });
      }
      console.log("Slash commands registered!");
    } catch (err) {
      console.error("Failed to register slash commands:", err);
    }
  }
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const guildId = interaction.guildId;
  const lang = getLang(guildId);
  const t = locales[lang];

  if (interaction.commandName === "lang") {
    const chosen = interaction.options.getString("language", true);
    const cfg = loadConfig();
    cfg[guildId] = { ...(cfg[guildId] || {}), lang: chosen };
    saveConfig(cfg);
    await interaction.reply({ content: locales[chosen].lang_set, ephemeral: true });
    return;
  }

  if (interaction.commandName === "setwelcome") {
    const channel = interaction.options.getChannel("channel", true);
    const cfg = loadConfig();
    cfg[guildId] = { ...(cfg[guildId] || {}), welcomeChannelId: channel.id };
    saveConfig(cfg);
    await interaction.reply({
      content: t.welcome_set.replace("{channel}", `<#${channel.id}>`),
      ephemeral: true
    });
    return;
  }

  if (interaction.commandName === "rules") {
    const embed = new EmbedBuilder()
      .setTitle(t.rules_title)
      .setDescription(t.rules_body)
      .setColor(0x5865f2);
    await interaction.reply({ embeds: [embed] });
  }
});

client.login(process.env.DISCORD_TOKEN);
