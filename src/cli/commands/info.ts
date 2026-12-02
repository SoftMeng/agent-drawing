import type { Command } from 'commander';
import { CHART_CATALOG } from '../../core/charts/registry.js';
import { DATA_SHAPE_LABEL } from '../../core/charts/definition.js';
import { LAYOUT_VOCABULARY } from '../../core/layout/vocabulary.js';
import { THEMES } from '../../core/theme/themes.js';
import { PALETTES } from '../../core/theme/palettes.js';
import { FONT_PAIRS } from '../../core/theme/fonts.js';
import { providerStatus } from '../../core/ai/registry.js';
import { padEnd } from '../format.js';

export function registerTypes(program: Command): void {
  program
    .command('types')
    .description('列出支持的图表类型')
    .option('--json', '以 JSON 输出')
    .action((options: { json?: boolean }) => {
      if (options.json) {
        process.stdout.write(`${JSON.stringify(CHART_CATALOG, null, 2)}\n`);
        return;
      }
      const lines = CHART_CATALOG.map(
        (entry) =>
          `  ${padEnd(entry.type, 10)} ${padEnd(entry.name, 12)} ${padEnd(DATA_SHAPE_LABEL[entry.dataShape], 10)} ${entry.use}`,
      );
      process.stdout.write(`图表类型：\n${lines.join('\n')}\n`);
    });
}

export function registerLayout(program: Command): void {
  program
    .command('layout')
    .description('列出布局意图词表（--density / --direction / --emphasis / --node-size）')
    .option('--json', '以 JSON 输出')
    .action((options: { json?: boolean }) => {
      if (options.json) {
        process.stdout.write(`${JSON.stringify(LAYOUT_VOCABULARY, null, 2)}\n`);
        return;
      }
      const lines = LAYOUT_VOCABULARY.map(
        (entry) => `  ${padEnd(entry.key, 12)} ${padEnd(entry.values, 26)} ${entry.hint}`,
      );
      process.stdout.write(`布局意图词表：\n${lines.join('\n')}\n`);
    });
}

export function registerThemes(program: Command): void {
  program
    .command('themes')
    .description('列出主题、配色与字体')
    .option('--json', '以 JSON 输出')
    .action((options: { json?: boolean }) => {
      const payload = { themes: THEMES, palettes: PALETTES, fonts: FONT_PAIRS };
      if (options.json) {
        process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
        return;
      }
      const themeLines = THEMES.map(
        (theme) => `  ${padEnd(theme.id, 10)} ${padEnd(theme.name, 20)} ${theme.isHandDrawn ? '手绘' : '规范'}`,
      );
      const fontLines = FONT_PAIRS.map((font) => `  ${padEnd(font.id, 10)} ${font.name}`);
      process.stdout.write(
        [
          `主题：\n${themeLines.join('\n')}`,
          `字体：\n${fontLines.join('\n')}`,
          `配色：${PALETTES.length} 组（0 - ${PALETTES.length - 1}）`,
          '',
        ].join('\n'),
      );
    });
}

export function registerProviders(program: Command): void {
  program
    .command('providers')
    .description('列出 AI provider 与凭据状态')
    .option('--json', '以 JSON 输出')
    .action((options: { json?: boolean }) => {
      const status = providerStatus();
      if (options.json) {
        process.stdout.write(`${JSON.stringify(status, null, 2)}\n`);
        return;
      }
      const lines = status.map(
        (provider) =>
          `  ${provider.configured ? '✓' : '✗'} ${padEnd(provider.id, 20)} ${provider.name}` +
          (provider.configured ? '' : `  缺少 ${provider.missingEnv.join(', ')}`),
      );
      process.stdout.write(`AI Provider：\n${lines.join('\n')}\n`);
    });
}
