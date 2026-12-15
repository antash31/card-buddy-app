// #genai: One open request: what it is about, where it stands, and what you can do with it.
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import { TextLink } from '@/components/actions/TextLink';
import { Surface } from '@/components/surfaces/Surface';
import { useTheme } from '@/providers/ThemeProvider';

import { askedFor, statusLine, topicLabel } from '../lib/consultCopy';

export function ConsultationCard({ item, slots, onCancel, cancelling }) {
  const theme = useTheme();
  const confirmed = item.status === 'confirmed';

  const confirmCancel = () =>
    Alert.alert('Cancel this request?', 'You can ask for another one at any time.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Cancel request', style: 'destructive', onPress: () => onCancel(item.consultationId) },
    ]);

  return (
    <Surface>
      <View style={{ gap: theme.spacing.xs }}>
        <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{topicLabel(item.topic)}</Text>
        <Text style={[theme.textStyles.body, { color: confirmed ? theme.colors.primary : theme.colors.textMuted }]}>
          {statusLine(item)}
        </Text>
        {confirmed ? null : (
          <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>You asked for {askedFor(item, slots)}.</Text>
        )}
        {item.note ? (
          <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]} numberOfLines={3}>
            “{item.note}”
          </Text>
        ) : null}
        {item.advisorNote ? (
          <Text style={[theme.textStyles.caption, { color: theme.colors.text }]}>{item.advisorNote}</Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        {confirmed && item.meetingLink ? (
          <TextLink label="Join the call" onPress={() => Linking.openURL(item.meetingLink)} align="start" />
        ) : null}
        {item.canCancel ? (
          <TextLink label={cancelling ? 'Cancelling…' : 'Cancel this request'} onPress={cancelling ? undefined : confirmCancel} align="start" />
        ) : null}
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  actions: { marginTop: 12, gap: 8, alignItems: 'flex-start' },
});
