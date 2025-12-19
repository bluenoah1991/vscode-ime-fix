#!/usr/bin/env node

import { spawn } from 'child_process';

const isVSCode = process.env.TERM_PROGRAM === 'vscode';
const isWindows = process.platform === 'win32';

if (process.argv.length < 3) {
    console.error('Usage: vscode-ime-fix <command> [args...]');
    console.error('');
    console.error('Example:');
    console.error('  vscode-ime-fix claude');
    console.error('  vscode-ime-fix omx');
    process.exit(1);
}

const command = process.argv[2];
const args = process.argv.slice(3);

let cursorInterval;

if (isWindows && isVSCode && process.stdout.isTTY) {
    cursorInterval = setInterval(() => {
        process.stdout.write('\x1B[?25h');
    }, 100);
}

const cleanup = () => {
    if (cursorInterval) {
        clearInterval(cursorInterval);
    }
};

const child = spawn(command, args, {
    stdio: 'inherit',
    shell: true,
});

child.on('exit', (code) => {
    cleanup();
    process.exit(code || 0);
});

child.on('error', (err) => {
    cleanup();
    console.error(`Failed to start command: ${err.message}`);
    process.exit(1);
});

process.on('SIGINT', () => {
    child.kill('SIGINT');
});

process.on('SIGTERM', () => {
    child.kill('SIGTERM');
});
