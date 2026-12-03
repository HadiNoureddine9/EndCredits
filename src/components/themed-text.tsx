import { Text, type TextProps } from 'react-native';

import { Type, type ColorToken, type TypeToken } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextProps = TextProps & {
  /** A name from the DESIGN.md type scale. */
  type?: TypeToken;
  color?: ColorToken;
};

export function ThemedText({ style, type = 'body', color = 'fg', ...rest }: ThemedTextProps) {
  const theme = useTheme();
  return <Text style={[Type[type], { color: theme[color] }, style]} {...rest} />;
}
