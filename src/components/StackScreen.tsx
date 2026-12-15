import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { spacing, usePageFrame, useThemeColors } from '@/theme';

type Props = {
  children: ReactNode;
  /** Gaps and extra padding for the scrolling content (side margins are added here). */
  contentStyle?: StyleProp<ViewStyle>;
  /** Stays in place above the scrolling content, e.g. a title with a close button. */
  header?: ReactNode;
};

/**
 * A pushed screen's page (anything outside the tabs). The native SafeAreaView measures where the
 * screen really sits, so content clears the status bar and the navigation bar on edge-to-edge
 * Android, without an extra gap inside an iOS sheet. Text boxes stay above the keyboard, and the
 * page stays a readable width on tablets and unfolded phones.
 */
export function StackScreen({ children, contentStyle, header }: Props) {
  const colors = useThemeColors();
  const frame = usePageFrame();

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.screen, { backgroundColor: colors.bg }]}>
      {/* Edge to edge, the window no longer shrinks for the keyboard: pad instead. */}
      <KeyboardAvoidingView behavior="padding" style={styles.screen}>
        {header !== undefined ? (
          <View style={[frame, styles.header, { borderBottomColor: colors.border }]}>{header}</View>
        ) : null}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, contentStyle, frame]}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  content: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
});
