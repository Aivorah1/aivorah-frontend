import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

export default function PortfolioCaption({ caption, style }: { caption: string; style?: StyleProp<TextStyle> }) {
  const tokens = caption.split(/(\*\*[^*\n]+\*\*|_[^_\n]+_|\+\+[^+\n]+\+\+)/g);
  return (
    <Text style={style}>
      {tokens.map((part, index) => {
        if (index % 2 === 0) return part;
        if (part.startsWith('**')) return <Text key={index} style={{ fontWeight: 'bold' }}>{part.slice(2, -2)}</Text>;
        if (part.startsWith('++')) return <Text key={index} style={{ textDecorationLine: 'underline' }}>{part.slice(2, -2)}</Text>;
        return <Text key={index} style={{ fontStyle: 'italic' }}>{part.slice(1, -1)}</Text>;
      })}
    </Text>
  );
}
