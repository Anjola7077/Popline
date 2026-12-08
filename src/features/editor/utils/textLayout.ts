type TextWrapOptions = {
  letterSpacing?: number;
  fontWeight?: '400' | '500' | '600' | '700' | '800' | '900';
  fontStyle?: 'normal' | 'italic';
};

export const wrapGradientText = (
  content: string,
  width: number,
  fontSize: number,
  options: TextWrapOptions = {}
): string[] => {
  const weight = Number(options.fontWeight ?? '700');
  const weightFactor = 1 + Math.max(0, weight - 400) / 10000;
  const styleFactor = options.fontStyle === 'italic' ? 1.015 : 1;
  const letterSpacing = options.letterSpacing ?? 0;
  const averageCharWidth = Math.max(
    fontSize * 0.25,
    (fontSize * 0.58 + letterSpacing) * weightFactor * styleFactor
  );
  const maxChars = Math.max(1, Math.floor(width / averageCharWidth));

  return content.split('\\n').flatMap((paragraph) => {
    const words = paragraph.split(/\\s+/).filter(Boolean);
    if (!words.length) return [''];

    const lines: string[] = [];
    let line = '';

    words.forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;

      if (line && candidate.length > maxChars) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });

    if (line) lines.push(line);
    return lines;
  });
};
