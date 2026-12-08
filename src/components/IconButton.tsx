import { useMemo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/themes';
import type { IconName } from '../types/project';

type Props = {
  icon: IconName;
  onPress: () => void;
};

export default function IconButton({ icon, onPress }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <Pressable style={styles.iconButton} onPress={onPress}>
      <Ionicons name={icon} size={20} color={theme.white} />
    </Pressable>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  });
}
