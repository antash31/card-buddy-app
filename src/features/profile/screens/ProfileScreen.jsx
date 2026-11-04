// #genai: The account page, laid out as a profile card: a sky banner, a character standing on its edge, the
// name, a stat row, and a row of the buttons that matter (tracking, appearance, sign out).
//
// It lives in the curtain that pulls down from the top of Cards; `onClose` puts the curtain away before
// anything that leaves the screen. Everyone has a character — chosen from the eight, or picked from their
// name until they choose — and the banner takes its sky from it. The little bar beside the character is the
// wallet: one tick for every card held, in that card's colour.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Rect, Stop } from 'react-native-svg';

import { toneForBank } from '@/components/brand/cardTone';
import { Character } from '@/components/brand/Character';
import { CHARACTERS, characterFor } from '@/components/brand/characters';
import { ActivityIcon, DeviceIcon, LogOutIcon, MoonIcon, SunIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { PressableScale } from '@/components/motion/PressableScale';
import { Reveal } from '@/components/motion/Reveal';
import { useSignOut } from '@/features/auth/hooks/useAuthActions';
import { useMyCards } from '@/features/card-nest/hooks/useNest';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';

const COVER_HEIGHT = 128;
const AVATAR = 96;
const RING = 5;
const TICKS = 16;
const THEMES = [
  { value: 'system', label: 'System', Icon: DeviceIcon },
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon },
];

/** The banner: the character's sky with a few soft clouds on it. */
function Cover({ character, width, dark }) {
  const clouds = [
    { x: width * 0.3, y: 74, r: [30, 24, 22], dx: [0, 30, -28], dy: [0, 8, 10] },
    { x: width * 0.78, y: 46, r: [24, 19, 17], dx: [0, 24, -22], dy: [0, 6, 8] },
  ];

  return (
    <Svg width={width} height={COVER_HEIGHT}>
      <Defs>
        <LinearGradient id="cover-sky" x1="0" y1="0" x2="0.6" y2="1">
          <Stop offset="0" stopColor={character.bg[0]} />
          <Stop offset="1" stopColor={character.bg[1]} />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={COVER_HEIGHT} fill="url(#cover-sky)" />
      {clouds.map((cloud, index) => (
        <G key={index} fill="#FFFFFF" opacity={dark ? 0.2 : 0.55}>
          {cloud.r.map((radius, i) => (
            <Circle key={i} cx={cloud.x + cloud.dx[i]} cy={cloud.y + cloud.dy[i]} r={radius} />
          ))}
        </G>
      ))}
      {dark ? <Rect width={width} height={COVER_HEIGHT} fill="rgba(16,22,58,0.55)" /> : null}
    </Svg>
  );
}

function Stat({ value, label }) {
  const theme = useTheme();

  return (
    <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <Text style={[theme.textStyles.title, { color: theme.colors.text }]}>{value}</Text>
      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{label}</Text>
    </View>
  );
}

function Action({ icon: Icon, label, onPress, loading }) {
  const theme = useTheme();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      haptic="selection"
      onPress={onPress}
      disabled={loading}
      scaleTo={0.97}
      dimTo={0.88}
      hitSlop={0}
      style={styles.action}
    >
      <Icon size={23} color={theme.colors.text} />
      <Text style={[theme.textStyles.caption, { color: theme.colors.textMuted }]}>{label}</Text>
    </PressableScale>
  );
}

export function ProfileScreen({ onClose }) {
  const theme = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const signOut = useSignOut();
  const nest = useMyCards();

  const preference = useSettingsStore((state) => state.themePreference);
  const setPreference = useSettingsStore((state) => state.setThemePreference);
  const characterId = useSettingsStore((state) => state.characterId);
  const setCharacter = useSettingsStore((state) => state.setCharacter);
  const [choosing, setChoosing] = useState(false);

  const dark = theme.mode === 'dark';
  const character = characterFor(profile?.fullName, characterId);
  const cards = nest.data?.cards ?? [];
  const banks = new Set(cards.map((card) => card.bank)).size;
  const networks = new Set(cards.map((card) => card.network).filter(Boolean)).size;

  const cardWidth = width - theme.metrics.gutter * 2;
  const current = THEMES.find((option) => option.value === preference) ?? THEMES[0];
  const nextTheme = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];

  const goTracking = () => {
    onClose?.();
    router.push('/tracking');
  };

  const pillBackground = dark ? 'rgba(16,20,36,0.72)' : 'rgba(255,255,255,0.82)';

  return (
    <AppScreen>
      <View style={[styles.card, { backgroundColor: theme.colors.surface }, theme.materials.shadow.md]}>
        <View style={styles.coverWrap}>
          <View style={[styles.cover, { width: cardWidth - 16 }]}>
            <Cover character={character} width={cardWidth - 16} dark={dark} />
          </View>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={choosing ? 'Done choosing a character' : 'Change character'}
            haptic="selection"
            onPress={() => setChoosing((value) => !value)}
            scaleTo={0.96}
            dimTo={0.9}
            hitSlop={0}
            style={[styles.pill, { backgroundColor: pillBackground }, theme.materials.shadow.sm]}
          >
            <Text style={[theme.textStyles.bodyStrong, { color: theme.colors.text }]}>{choosing ? 'Done' : 'Change'}</Text>
          </PressableScale>
        </View>

        <View style={[styles.avatarRing, { backgroundColor: theme.colors.surface }]}>
          <Character character={character} size={AVATAR} />
        </View>

        <View style={styles.wallet} accessible accessibilityLabel={`${cards.length} ${cards.length === 1 ? 'card' : 'cards'} held`}>
          <Text style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>wallet</Text>
          <View style={styles.ticks}>
            {Array.from({ length: TICKS }, (_, index) => {
              const card = cards[index];
              const color = card ? theme.materials.cardTones[toneForBank(card.bank)].colors[0] : theme.colors.border;
              return <View key={index} style={[styles.tick, { backgroundColor: color }]} />;
            })}
          </View>
        </View>

        <View style={styles.identity}>
          <Text numberOfLines={2} style={[theme.textStyles.display, { color: theme.colors.text }]}>
            {profile?.fullName ?? 'Account'}
          </Text>
          <Text numberOfLines={1} style={[theme.textStyles.body, { color: theme.colors.textMuted }]}>
            {user?.email ?? ''}
          </Text>
        </View>

        <View style={[styles.row, styles.stats, { borderTopColor: theme.colors.border }]}>
          <Stat value={cards.length} label="Cards" />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <Stat value={banks} label="Banks" />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <Stat value={networks} label="Networks" />
        </View>

        <View style={[styles.row, styles.actions, { backgroundColor: theme.colors.surfaceAlt, borderTopColor: theme.colors.border }]}>
          <Action icon={ActivityIcon} label="Tracking" onPress={goTracking} />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <Action icon={current.Icon} label={`${current.label} theme`} onPress={() => setPreference(nextTheme.value)} />
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <Action icon={LogOutIcon} label="Sign out" loading={signOut.isPending} onPress={() => signOut.mutate()} />
        </View>
      </View>

      {choosing ? (
        <Reveal distance={10}>
          <View style={[styles.picker, { backgroundColor: theme.colors.surface }, theme.materials.shadow.sm]}>
            <Text style={[theme.textStyles.micro, { color: theme.colors.textMuted }]}>Choose your character</Text>
            <View style={styles.grid}>
              {CHARACTERS.map((option) => {
                const selected = option.id === character.id;
                return (
                  <PressableScale
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityLabel={option.label}
                    accessibilityState={{ selected }}
                    haptic="selection"
                    onPress={() => setCharacter(option.id)}
                    scaleTo={0.94}
                    dimTo={0.9}
                    hitSlop={0}
                    style={styles.choice}
                  >
                    <View style={[styles.choiceRing, { borderColor: selected ? theme.colors.primary : 'transparent' }]}>
                      <Character character={option} size={62} />
                    </View>
                    <Text style={[theme.textStyles.caption, { color: selected ? theme.colors.text : theme.colors.textMuted }]}>
                      {option.label}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>
        </Reveal>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 36,
    overflow: 'visible',
  },
  coverWrap: {
    padding: 8,
  },
  cover: {
    height: COVER_HEIGHT,
    borderRadius: 28,
    overflow: 'hidden',
  },
  pill: {
    position: 'absolute',
    top: 20,
    right: 20,
    paddingHorizontal: 18,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRing: {
    position: 'absolute',
    left: 22,
    top: 8 + COVER_HEIGHT - AVATAR / 2 - RING,
    width: AVATAR + RING * 2,
    height: AVATAR + RING * 2,
    borderRadius: (AVATAR + RING * 2) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wallet: {
    position: 'absolute',
    left: 22 + AVATAR + RING * 2 + 14,
    top: 8 + COVER_HEIGHT + 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ticks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  tick: {
    width: 4,
    height: 16,
    borderRadius: 2,
  },
  identity: {
    paddingHorizontal: 24,
    paddingTop: AVATAR / 2 + RING + 6,
    paddingBottom: 22,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  stats: {
    paddingVertical: 18,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
  },
  actions: {
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  action: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 18,
  },
  picker: {
    borderRadius: 32,
    padding: 20,
    gap: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 14,
  },
  choice: {
    width: '25%',
    alignItems: 'center',
    gap: 6,
  },
  choiceRing: {
    padding: 3,
    borderRadius: 40,
    borderWidth: 3,
  },
});
