#!/usr/bin/env node
import { Command } from 'commander';
import { registerRender } from './commands/render.js';
import { registerExtract } from './commands/extract.js';
import { registerLayout, registerProviders, registerThemes, registerTypes } from './commands/info.js';
import { registerDoctor } from './commands/doctor.js';
import { startStdioServer } from '../mcp/server.js';
import { reportError } from './report.js';

const program = new Command();

program
  .name('agent-draw')
  .description('把自然语言变成结构化图表图片：CLI / MCP Server / Claude Code Skill')
  .version('0.1.0')
  .showHelpAfterError();

program
  .command('mcp')
  .description('以 stdio 协议启动 MCP Server，供 Claude Code 等客户端调用')
  .action(async () => {
    try {
      await startStdioServer();
    } catch (error) {
      reportError(error, false);
      process.exitCode = 1;
    }
  });

registerRender(program);
registerExtract(program);
registerTypes(program);
registerLayout(program);
registerThemes(program);
registerProviders(program);
registerDoctor(program);

await program.parseAsync(process.argv);
