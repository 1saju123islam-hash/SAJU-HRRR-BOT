const { spawn } = require('child_process');
const express = require('express');
const chalk = require('chalk');
const config = require('./config.json');

const app = express();
const PORT = process.env.PORT || config.port || 3000;

app.get('/', (req, res) => {
  res.send(
    '<body style="background:#070000;color:#cc0000;font-family:monospace;text-align:center;padding-top:80px;">' +
    '<h1>🩸 ' + config.botName + ' IS AWAKE... 🩸</h1>' +
    '<p style="color:#888;">The darkness is listening to Messenger.</p>' +
    '</body>'
  );
});

app.listen(PORT, () => {
  console.log(chalk.red.bold('\n[🩸 PORTAL OPEN] Horror Uptime Server running on port ' + PORT));
});

function startBot() {
  const child = spawn('node', ['main.js'], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: true
  });

  child.on('close', (code) => {
    if (code === 2) {
      console.log(chalk.red('[💀 RITUAL STOPPED] Bot terminated manually.'));
      process.exit(0);
    }
    console.log(chalk.yellow('[👻 SOUL REBORN] Bot crashed with code ' + code + '. Respawning in 3s...'));
    setTimeout(startBot, 3000);
  });
}

startBot();
