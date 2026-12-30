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

function getEcon(guildId, userId) {
  const cfg = loadConfig();
  cfg.economy = cfg.economy || {};
  cfg.economy[guildId] = cfg.economy[guildId] || {};
  cfg.economy[guildId][userId] = cfg.economy[guildId][userId] || {
    coins: 0,
    lastDaily: 0,
    lastWork: 0
  };
  return { cfg, userEcon: cfg.economy[guildId][userId] };
}

function formatLeft(ms) {
  const totalSec = Math.max(1, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

const owoify = (str) =>
  str
    .replace(/(?:r|l)/g, "w")
    .replace(/(?:R|L)/g, "W")
    .replace(/n([aeiou])/gi, "ny$1") +
  " " +
  ["owo", "uwu", ">w<", "^w^"][Math.floor(Math.random() * 4)];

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
    .setDescription("Show server rules / Серверийн дүрэм харуулах"),
  new SlashCommandBuilder()
    .setName("announce")
    .setDescription("Send an announcement / Мэдэгдэл явуулах")
    .addChannelOption((opt) =>
      opt.setName("channel").setDescription("Target channel").setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName("message").setDescription("Announcement text").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Show user info / Хэрэглэгчийн мэдээлэл")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("Target user").setRequired(false)
    ),
  new SlashCommandBuilder()
    .setName("owo")
    .setDescription("OwOify text")
    .addStringOption((o) => o.setName("text").setDescription("Text").setRequired(true)),
  new SlashCommandBuilder()
    .setName("hug")
    .setDescription("Hug someone")
    .addUserOption((o) => o.setName("user").setDescription("Target").setRequired(true)),
  new SlashCommandBuilder()
    .setName("pat")
    .setDescription("Pat someone")
    .addUserOption((o) => o.setName("user").setDescription("Target").setRequired(true)),
  new SlashCommandBuilder()
    .setName("8ball")
    .setDescription("Ask magic 8-ball")
    .addStringOption((o) => o.setName("question").setDescription("Question").setRequired(true)),
  new SlashCommandBuilder()
    .setName("balance")
    .setDescription("Check coin balance")
    .addUserOption((o) => o.setName("user").setDescription("Target user")),
  new SlashCommandBuilder()
    .setName("daily")
    .setDescription("Claim daily coins"),
  new SlashCommandBuilder()
    .setName("work")
    .setDescription("Work for coins"),
  new SlashCommandBuilder()
    .setName("rob")
    .setDescription("Rob another user")
    .addUserOption((o) => o.setName("user").setDescription("Target user").setRequired(true)),
  new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("Top users by coins"),
  new SlashCommandBuilder()
    .setName("coinflip")
    .setDescription("Flip a coin and bet coins")
    .addStringOption((o) =>
      o
        .setName("side")
        .setDescription("heads or tails")
        .setRequired(true)
        .addChoices(
          { name: "Heads", value: "heads" },
          { name: "Tails", value: "tails" }
        )
    )
    .addIntegerOption((o) => o.setName("bet").setDescription("Bet amount").setMinValue(10).setRequired(true)),
  new SlashCommandBuilder()
    .setName("dice")
    .setDescription("Roll a dice and bet coins")
    .addIntegerOption((o) => o.setName("bet").setDescription("Bet amount").setMinValue(10).setRequired(true)),
  new SlashCommandBuilder()
    .setName("slots")
    .setDescription("Play slot machine")
    .addIntegerOption((o) => o.setName("bet").setDescription("Bet amount").setMinValue(10).setRequired(true))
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
    return;
  }

  if (interaction.commandName === "announce") {
    const channel = interaction.options.getChannel("channel", true);
    const message = interaction.options.getString("message", true);

    const embed = new EmbedBuilder()
      .setTitle(t.announce_title)
      .setDescription(message)
      .setColor(0x5865f2)
      .setTimestamp();

    await channel.send({ embeds: [embed] });
    await interaction.reply({
      content: t.announce_sent.replace("{channel}", `<#${channel.id}>`),
      ephemeral: true
    });
    return;
  }

  if (interaction.commandName === "userinfo") {
    const targetUser = interaction.options.getUser("user") || interaction.user;
    const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
    const joinedText = member?.joinedAt
      ? `<t:${Math.floor(member.joinedAt.getTime() / 1000)}:R>`
      : "-";

    const embed = new EmbedBuilder()
      .setTitle(t.userinfo_title)
      .setThumbnail(targetUser.displayAvatarURL())
      .addFields(
        { name: t.userinfo_tag, value: targetUser.tag, inline: true },
        { name: t.userinfo_id, value: targetUser.id, inline: true },
        { name: t.userinfo_joined, value: joinedText, inline: false }
      )
      .setColor(0x5865f2);

    await interaction.reply({ embeds: [embed] });
    return;
  }

  if (interaction.commandName === "owo") {
    const text = interaction.options.getString("text", true);
    await interaction.reply(owoify(text));
    return;
  }

  if (interaction.commandName === "hug" || interaction.commandName === "pat") {
    const target = interaction.options.getUser("user", true);
    const key = interaction.commandName === "hug" ? "hug_msg" : "pat_msg";
    const msg = t[key]
      .replace("{user}", `<@${interaction.user.id}>`)
      .replace("{target}", `<@${target.id}>`);
    await interaction.reply({
      embeds: [new EmbedBuilder().setDescription(msg).setColor(0xff9ebb)]
    });
    return;
  }

  if (interaction.commandName === "8ball") {
    const q = interaction.options.getString("question", true);
    const ans = t.ball_answers[Math.floor(Math.random() * t.ball_answers.length)];
    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setTitle(t.ball_title)
          .addFields({ name: "Q", value: q }, { name: "A", value: ans })
          .setColor(0x9b59b6)
      ]
    });
    return;
  }

  if (interaction.commandName === "balance") {
    const target = interaction.options.getUser("user") || interaction.user;
    const { userEcon } = getEcon(guildId, target.id);
    await interaction.reply(
      t.bal_msg.replace("{user}", `<@${target.id}>`).replace("{coins}", userEcon.coins)
    );
    return;
  }

  if (interaction.commandName === "daily") {
    const { cfg, userEcon } = getEcon(guildId, interaction.user.id);
    const cd = 24 * 60 * 60 * 1000;
    const left = userEcon.lastDaily + cd - Date.now();
    if (left > 0) {
      await interaction.reply({ content: t.daily_wait.replace("{time}", formatLeft(left)), ephemeral: true });
      return;
    }
    const amount = 250;
    userEcon.coins += amount;
    userEcon.lastDaily = Date.now();
    saveConfig(cfg);
    await interaction.reply(t.daily_ok.replace("{amount}", amount));
    return;
  }

  if (interaction.commandName === "work") {
    const { cfg, userEcon } = getEcon(guildId, interaction.user.id);
    const cd = 60 * 60 * 1000;
    const left = userEcon.lastWork + cd - Date.now();
    if (left > 0) {
      await interaction.reply({ content: t.work_wait.replace("{time}", formatLeft(left)), ephemeral: true });
      return;
    }
    const amount = Math.floor(Math.random() * 120) + 50;
    userEcon.coins += amount;
    userEcon.lastWork = Date.now();
    saveConfig(cfg);
    await interaction.reply(t.work_ok.replace("{amount}", amount));
    return;
  }

  if (interaction.commandName === "rob") {
    const target = interaction.options.getUser("user", true);
    if (target.id === interaction.user.id || target.bot) {
      await interaction.reply({ content: t.rob_poor, ephemeral: true });
      return;
    }
    const { cfg, userEcon: robber } = getEcon(guildId, interaction.user.id);
    const victim = getEcon(guildId, target.id).userEcon;
    if (victim.coins < 50) {
      await interaction.reply({ content: t.rob_poor, ephemeral: true });
      return;
    }
    const success = Math.random() < 0.5;
    if (success) {
      const amount = Math.min(victim.coins, Math.floor(Math.random() * 100) + 20);
      victim.coins -= amount;
      robber.coins += amount;
      saveConfig(cfg);
      await interaction.reply(
        t.rob_ok.replace("{target}", `<@${target.id}>`).replace("{amount}", amount)
      );
    } else {
      const fine = Math.min(robber.coins, 50);
      robber.coins -= fine;
      victim.coins += fine;
      saveConfig(cfg);
      await interaction.reply(
        t.rob_fail.replace("{target}", `<@${target.id}>`).replace("{amount}", fine)
      );
    }
    return;
  }

  if (interaction.commandName === "leaderboard") {
    const cfg = loadConfig();
    const guildEcon = cfg.economy?.[guildId] || {};
    const top = Object.entries(guildEcon)
      .sort((a, b) => (b[1].coins || 0) - (a[1].coins || 0))
      .slice(0, 10);

    const desc = top.length
      ? top.map(([id, data], i) => `${i + 1}. <@${id}> — **${data.coins || 0}**`).join("\n")
      : "-";

    await interaction.reply({
      embeds: [new EmbedBuilder().setTitle(t.lb_title).setDescription(desc).setColor(0xf1c40f)]
    });
    return;
  }

  if (interaction.commandName === "coinflip") {
    const side = interaction.options.getString("side", true);
    const bet = interaction.options.getInteger("bet", true);
    const { cfg, userEcon } = getEcon(guildId, interaction.user.id);
    if (userEcon.coins < bet) {
      await interaction.reply({ content: t.no_coins.replace("{min}", bet), ephemeral: true });
      return;
    }
    const result = Math.random() < 0.5 ? "heads" : "tails";
    if (result === side) {
      userEcon.coins += bet;
      saveConfig(cfg);
      await interaction.reply(t.cf_win.replace("{side}", result).replace("{amount}", bet));
    } else {
      userEcon.coins -= bet;
      saveConfig(cfg);
      await interaction.reply(t.cf_lose.replace("{side}", result).replace("{amount}", bet));
    }
    return;
  }

  if (interaction.commandName === "dice") {
    const bet = interaction.options.getInteger("bet", true);
    const { cfg, userEcon } = getEcon(guildId, interaction.user.id);
    if (userEcon.coins < bet) {
      await interaction.reply({ content: t.no_coins.replace("{min}", bet), ephemeral: true });
      return;
    }
    const roll = Math.floor(Math.random() * 6) + 1;
    if (roll === 6) {
      const win = bet * 3;
      userEcon.coins += win;
      saveConfig(cfg);
      await interaction.reply(t.dice_win.replace("{roll}", roll).replace("{amount}", win));
    } else if (roll >= 4) {
      const win = Math.floor(bet * 0.5);
      userEcon.coins += win;
      saveConfig(cfg);
      await interaction.reply(t.dice_win.replace("{roll}", roll).replace("{amount}", win));
    } else {
      userEcon.coins -= bet;
      saveConfig(cfg);
      await interaction.reply(t.dice_lose.replace("{roll}", roll).replace("{amount}", bet));
    }
    return;
  }

  if (interaction.commandName === "slots") {
    const bet = interaction.options.getInteger("bet", true);
    const { cfg, userEcon } = getEcon(guildId, interaction.user.id);
    if (userEcon.coins < bet) {
      await interaction.reply({ content: t.no_coins.replace("{min}", bet), ephemeral: true });
      return;
    }
    const pool = ["🍒", "🍋", "💎", "🔔", "🍀"];
    const r = [
      pool[Math.floor(Math.random() * pool.length)],
      pool[Math.floor(Math.random() * pool.length)],
      pool[Math.floor(Math.random() * pool.length)]
    ];
    const reels = `[ ${r.join(" | ")} ]`;

    if (r[0] === r[1] && r[1] === r[2]) {
      const win = bet * 4;
      userEcon.coins += win;
      saveConfig(cfg);
      await interaction.reply(t.slots_win.replace("{reels}", reels).replace("{amount}", win));
    } else if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) {
      const win = Math.floor(bet * 0.5);
      userEcon.coins += win;
      saveConfig(cfg);
      await interaction.reply(t.slots_win.replace("{reels}", reels).replace("{amount}", win));
    } else {
      userEcon.coins -= bet;
      saveConfig(cfg);
      await interaction.reply(t.slots_lose.replace("{reels}", reels).replace("{amount}", bet));
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
client.login(process.env.DISCORD_TOKEN);
