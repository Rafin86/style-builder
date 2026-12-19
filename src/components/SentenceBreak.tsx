import { useState } from 'react';
import { Text, View, type StyleProp, type TextStyle } from 'react-native';

/** Splits text into its sentences: "Contrast has a direction. Choose it on purpose." gives two. */
export function sentences(text: string): string[] {
  return text.match(/[^.!?]+[.!?]+["')\u201d\u2019]*\s*|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
}

/**
 * Text of two sentences that wraps to two lines anyway is set with the second sentence on its own line, but only
 * when each sentence fits on one line at this width (Daniel, Dec 19). Otherwise it wraps as usual. The lines are
 * measured at render time with hidden copies of the text, so it works at any width and font size.
 */
export function SentenceBreak({ text, style, numberOfLines }: { text: string; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const parts = sentences(text);
  const two = parts.length === 2;
  const [lines, setLines] = useState<{ all?: number; a?: number; b?: number }>({});
  const broken = two && lines.all === 2 && lines.a === 1 && lines.b === 1;
  const measure = (key: 'all' | 'a' | 'b') => (e: { nativeEvent: { lines: unknown[] } }) => {
    const n = e.nativeEvent.lines.length;
    setLines((l) => (l[key] === n ? l : { ...l, [key]: n }));
  };
  return (
    <View>
      <Text numberOfLines={numberOfLines} style={style}>
        {broken ? `${parts[0]}\n${parts[1]}` : text}
      </Text>
      {two ? (
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 }}>
          <Text style={style} onTextLayout={measure('all')}>
            {text}
          </Text>
          <Text style={style} onTextLayout={measure('a')}>
            {parts[0]}
          </Text>
          <Text style={style} onTextLayout={measure('b')}>
            {parts[1]}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
