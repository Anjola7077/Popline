import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/themes';

type Props = {
  title: string;
  action?: string;
  onAction?: () => void;
};

export default function SectionHeading({ title, action, onAction }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <Pressable onPress={onAction} style={styles.sectionAction}>
          <Text style={styles.actionText}>{action}</Text>
          <Ionicons name="arrow-forward" size={13} color={theme.lime} />
        </Pressable>
      )}
    </View>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    color: theme.white,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    color: theme.lime,
    fontSize: 11,
    fontWeight: '600',
  },
  });
}
