/** 语义节点配色：与 trapa-ai 保持一致的语义直觉。 */
export function semanticColor(type: string | undefined, fallback: string): string {
  switch (type) {
    case 'start':
      return '#bbf7d0';
    case 'end':
      return '#fecaca';
    case 'decision':
      return '#fef3c7';
    default:
      return fallback;
  }
}
