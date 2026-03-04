const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function findVSCodeSockets() {
  const uid = process.getuid();
  const searchDirs = [
    `/run/user/${uid}`,
    `/tmp/runtime-${uid}`,
    '/tmp',
  ];

  const sockets = [];
  for (const dir of searchDirs) {
    if (!fs.existsSync(dir)) continue;
    try {
      const files = fs.readdirSync(dir)
        .filter(f => f.startsWith('vscode-ipc') && f.endsWith('.sock'))
        .map(f => {
          const fullPath = path.join(dir, f);
          const stat = fs.statSync(fullPath);
          return { path: fullPath, mtime: stat.mtimeMs };
        });
      sockets.push(...files);
    } catch (_) {}
  }

  // sort by most recently modified
  sockets.sort((a, b) => b.mtime - a.mtime);
  return sockets.map(s => s.path);
}

const sockets = findVSCodeSockets();
if (sockets.length === 0) {
  console.error('No VS Code IPC sockets found. Make sure VS Code is running.');
  process.exit(1);
}

console.log(`Using VS Code socket: ${sockets[0]}`);
const env = { ...process.env, VSCODE_IPC_HOOK_CLI: sockets[0] };
execSync('code --install-extension agent-visualizer.vsix --force', { env, stdio: 'inherit' });
