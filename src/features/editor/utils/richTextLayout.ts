import type { TextStyleRange } from '../../../types/project';

export type RichTextBaseStyle = {
  fontSize: number;
  fontWeight?: TextStyleRange['fontWeight'];
  fontStyle?: TextStyleRange['fontStyle'];
  letterSpacing?: number;
};

export type RichTextRun = {
  text: string;
  style: Partial<TextStyleRange>;
};

const styleAt = (
  index: number,
  ranges: TextStyleRange[],
): Partial<TextStyleRange> => {
  const range = ranges.find(item => index >= item.start && index < item.end);
  if (!range) return {};

  const { start, end, ...style } = range;
  return style;
};

const characterWidth = (
  style: Partial<TextStyleRange>,
  base: RichTextBaseStyle,
) => {
  const size = style.fontSize ?? base.fontSize;
  const weight = Number(style.fontWeight ?? base.fontWeight ?? '700');
  const italic = (style.fontStyle ?? base.fontStyle) === 'italic';
  const spacing = style.letterSpacing ?? base.letterSpacing ?? 0;
  const weightFactor = 1 + Math.max(0, weight - 400) / 10000;

  return Math.max(
    size * 0.25,
    (size * 0.58 + spacing) * weightFactor * (italic ? 1.015 : 1),
  );
};

export const layoutRichText = (
  content: string,
  width: number,
  base: RichTextBaseStyle,
  ranges: TextStyleRange[] = [],
): RichTextRun[][] => {
  const lines: Array<Array<{ char: string; style: Partial<TextStyleRange> }>> = [];
  let line: Array<{ char: string; style: Partial<TextStyleRange> }> = [];
  let lineWidth = 0;

  const finishLine = () => {
    lines.push(line);
    line = [];
    lineWidth = 0;
  };

  const tokens = /(\n|[^\S\n]+|[^\s]+)/g;
  let match: RegExpExecArray | null;

  while ((match = tokens.exec(content)) !== null) {
    const token = match[0];
    const start = match.index;

    if (token === '\n') {
      finishLine();
      continue;
    }

    const isSpace = /^\s+$/.test(token);
    const tokenWidth = Array.from(token).reduce((total, char, offset) => {
      return total + characterWidth(styleAt(start + offset, ranges), base);
    }, 0);

    if (isSpace && line.length === 0) continue;

    if (!isSpace && line.length > 0 && lineWidth + tokenWidth > width) {
      finishLine();
    }

    if (isSpace && line.length > 0 && lineWidth + tokenWidth > width) {
      continue;
    }

    Array.from(token).forEach((char, offset) => {
      const style = styleAt(start + offset, ranges);
      line.push({ char, style });
      lineWidth += characterWidth(style, base);
    });
  }

  if (line.length || lines.length === 0) finishLine();

  return lines.map(characters => {
    const runs: RichTextRun[] = [];

    characters.forEach(({ char, style }) => {
      const previous = runs[runs.length - 1];

      if (previous && JSON.stringify(previous.style) === JSON.stringify(style)) {
        previous.text += char;
      } else {
        runs.push({ text: char, style });
      }
    });

    return runs;
  });
};
