// #genai: The account page, laid out as a profile card in one of two looks and six fluid gradients:
//   Banner — a light card with the gradient as a banner and the avatar standing on its edge,
//   Full   — the whole card is the gradient, with white type on it.
// The card holds the name, three numbers about the wallet, and our buttons: Tracking (the big one),
// Sign out, the theme and "Customize", which opens the picker for the look and the gradient.
//
// It lives in the curtain that pulls down from the top of Cards; `onClose` puts the curtain away before
// anything that leaves the screen.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { FluidGradient } from '@/components/brand/FluidGradient';
import { GRADIENTS, LOOKS, gradientById } from '@/components/brand/gradients';
import { Glass } from '@/components/surfaces/Glass';
import { ActivityIcon, DeviceIcon, MoonIcon, NestIcon, ShieldIcon, SunIcon } from '@/components/icons';
import { AppScreen } from '@/components/layout/AppScreen';
import { PressableScale } from '@/components/motion/PressableScale';
import { Reveal } from '@/components/motion/Reveal';
import { useSignOut } from '@/features/auth/hooks/useAuthActions';
import { useMyCards } from '@/features/card-nest/hooks/useNest';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';

const PAD = 12;
const BANNER = 138;
const AVATAR = 88;
const RING = 5;
const RADIUS = 36;
const THEMES = [
  { value: 'system', label: 'System', Icon: DeviceIcon },
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon },
];

function initialsOf(name) {
  // Two at most: three or more stops reading as a monogram.
  return (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

/** The colours of everything drawn on the card, for each look. */
function inkFor(look, gradient, theme) {
  const dark = theme.mode === 'dark';

  if (look === 'banner') {
    const solid = dark ? '#EEF1FA' : '#0E1220';
    const onSolid = dark ? '#0E1220' : '#FFFFFF';
    return {
      fg: theme.colors.text,
      muted: theme.colors.textMuted,
      line: theme.colors.border,
      pill: solid,
      onPill: onSolid,
      control: theme.colors.borderStrong,
      cta: solid,
      onCta: onSolid,
      round: theme.colors.surfaceAlt,
      onRound: theme.colors.text,
      roundBorder: theme.colors.border,
      ring: dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.8)',
    };
  }

  if (gradient.ink === 'dark') {
    return {
      fg: '#1B2233',
      muted: 'rgba(27,34,51,0.72)',
      line: 'rgba(27,34,51,0.2)',
      pill: '#0E1220',
      onPill: '#FFFFFF',
      control: 'rgba(27,34,51,0.4)',
      cta: '#0E1220',
      onCta: '#FFFFFF',
      round: 'rgba(255,255,255,0.45)',
      onRound: '#1B2233',
      roundBorder: 'rgba(27,34,51,0.25)',
      ring: 'rgba(255,255,255,0.9)',
    };
  }

  return {
    fg: '#FFFFFF',
    muted: 'rgba(255,255,255,0.8)',
    line: 'rgba(255,255,255,0.28)',
    pill: 'rgba(255,255,255,0.18)',
    onPill: '#FFFFFF',
    control: 'rgba(255,255,255,0.55)',
    cta: 'rgba(255,255,255,0.95)',
    onCta: '#0E1220',
    round: 'rgba(255,255,255,0.18)',
    onRound: '#FFFFFF',
    roundBorder: 'rgba(255,255,255,0.45)',
    ring: 'rgba(255,255,255,0.92)',
  };
}

function Stat({ icon: Icon, value, label, ink }) {
  const theme = useTheme();

  return (
    <View style={styles.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <View style={styles.statValue}>
        <Icon size={20} color={ink.fg} />
        <Text style={[theme.textStyles.title, { color: ink.fg }]}>{value}</Text>
      </View>
      <Text style={[theme.textStyles.body, { color: ink.muted }]}>{label}</Text>
    </View>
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
  const look = useSettingsStore((state) => state.profileLook);
  const setLook = useSettingsStore((state) => state.setProfileLook);
  const gradientId = useSettingsStore((state) => state.profileGradient);
  const setGradient = useSettingsStore((state) => state.setProfileGradient);
  const [customizing, setCustomizing] = useState(false);
  const [cardHeight, setCardHeight] = useState(0);

  const gradient = gradientById(gradientId) ?? GRADIENTS[0];
  const ink = inkFor(look, gradient, theme);
  const full = look === 'full';

  const cards = nest.data?.cards ?? [];
  const banks = new Set(cards.map((card) => card.bank)).size;
  const networks = new Set(cards.map((card) => card.network).filter(Boolean)).size;

  const cardWidth = width - theme.metrics.gutter * 2;
  const current = THEMES.find((option) => option.value === preference) ?? THEMES[0];
  const nextTheme = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
  const initials = initialsOf(profile?.fullName) || '·';

  const goTracking = () => {
    onClose?.();
    router.push('/tracking');
  };

  const goExpert = () => {
    onClose?.();
    router.push('/consultation');
  };

  const controls = (
    <View style={styles.controls}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={customizing ? 'Done customizing' : 'Customize'}
        haptic="selection"
        onPress={() => setCustomizing((value) => !value)}
        scaleTo={0.96}
        dimTo={0.9}
        hitSlop={0}
        style={[styles.pill, { backgroundColor: ink.pill, borderColor: full ? ink.control : 'transparent' }]}
      >
        <Text style={[theme.textStyles.bodyStrong, { color: ink.onPill }]}>{customizing ? 'Done' : 'Customize'}</Text>
      </PressableScale>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${current.label} theme`}
        haptic="selection"
        onPress={() => setPreference(nextTheme.value)}
        scaleTo={0.94}
        dimTo={0.9}
        hitSlop={0}
        style={[styles.small, { borderColor: ink.control, backgroundColor: full ? 'rgba(255,255,255,0.12)' : theme.colors.surface }]}
      >
        <current.Icon size={20} color={full ? ink.fg : theme.colors.text} />
      </PressableScale>
    </View>
  );

  const avatar = (
    <View style={[styles.avatarRing, { backgroundColor: ink.ring }]}>
      {full ? (
        <View style={[styles.avatar, { backgroundColor: gradient.ink === 'dark' ? '#FFFFFF' : '#F6F1E4' }]}>
          <Text style={[theme.textStyles.title, { color: '#0E1220' }]}>{initials}</Text>
        </View>
      ) : (
        <View style={styles.avatar}>
          <FluidGradient colors={gradient.colors} width={AVATAR} height={AVATAR} animate={false} />
          <View style={styles.initials}>
            <Text style={[theme.textStyles.title, { color: gradient.ink === 'dark' ? '#1B2233' : '#FFFFFF' }]}>{initials}</Text>
          </View>
        </View>
      )}
    </View>
  );

  const body = (
    <View style={[styles.body, full && styles.bodyFull]}>
      {full ? (
        <View style={styles.fullTop}>
          {avatar}
          {controls}
        </View>
      ) : null}

      <View style={[styles.identity, full && { paddingTop: 14 }, !full && { paddingTop: AVATAR / 2 + RING + 8 }]}>
        <Text numberOfLines={2} style={[theme.textStyles.title, { color: ink.fg }]}>
          {profile?.fullName ?? 'Account'}
        </Text>
        <Text numberOfLines={1} style={[theme.textStyles.body, { color: ink.muted }]}>
          {user?.email ?? ''}
        </Text>
      </View>

      <View style={[styles.stats, { borderTopColor: ink.line }]}>
        <Stat icon={NestIcon} value={cards.length} label="Cards" ink={ink} />
        <Stat icon={ShieldIcon} value={banks} label="Banks" ink={ink} />
        <Stat icon={ActivityIcon} value={networks} label="Networks" ink={ink} />
      </View>

      <View style={styles.ctaRow}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Tracking"
          haptic="selection"
          onPress={goTracking}
          scaleTo={0.98}
          dimTo={0.92}
          hitSlop={0}
          style={[styles.cta, { backgroundColor: ink.cta }]}
        >
          <Text style={[theme.textStyles.bodyStrong, { color: ink.onCta }]}>Tracking</Text>
        </PressableScale>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Talk to an expert"
          haptic="selection"
          onPress={goExpert}
          scaleTo={0.98}
          dimTo={0.92}
          hitSlop={0}
          style={[styles.secondary, { backgroundColor: ink.round, borderColor: ink.roundBorder }]}
        >
          <Text style={[theme.textStyles.bodyStrong, { color: ink.onRound }]}>Talk to an expert</Text>
        </PressableScale>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          haptic="selection"
          onPress={() => signOut.mutate()}
          disabled={signOut.isPending}
          scaleTo={0.94}
          dimTo={0.88}
          hitSlop={0}
          style={[styles.secondary, { backgroundColor: ink.round, borderColor: ink.roundBorder }]}
        >
          <Text style={[theme.textStyles.bodyStrong, { color: ink.onRound }]}>Sign out</Text>
        </PressableScale>
      </View>
    </View>
  );

  return (
    <AppScreen>
      {full ? (
        <View style={[styles.card, { backgroundColor: gradient.colors[0], width: cardWidth }, theme.materials.shadow.md]}>
          <View style={styles.clip} onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}>
            {cardHeight ? (
              <View style={StyleSheet.absoluteFill}>
                <FluidGradient colors={gradient.colors} width={cardWidth} height={cardHeight} />
                {gradient.ink === 'light' ? <View style={[StyleSheet.absoluteFill, styles.scrim]} /> : null}
              </View>
            ) : null}
            {body}
          </View>
        </View>
      ) : (
        <Glass variant="regular" radius={RADIUS} shadow="md" style={{ width: cardWidth }} contentStyle={{ padding: PAD }}>
          <View style={[styles.banner, { width: cardWidth - PAD * 2 }]}>
            <FluidGradient colors={gradient.colors} width={cardWidth - PAD * 2} height={BANNER} />
            <View style={styles.bannerControls}>{controls}</View>
          </View>
          <View style={styles.avatarSlot}>{avatar}</View>
          {body}
        </Glass>
      )}

      {customizing ? (
        <Reveal distance={10}>
          <View style={[styles.picker, { backgroundColor: theme.colors.surface }, theme.materials.shadow.sm]}>
            <Text style={[theme.textStyles.micro, { color: theme.colors.textMuted }]}>Look</Text>
            <View style={styles.looks}>
              {LOOKS.map((option) => {
                const selected = option.id === look;
                return (
                  <PressableScale
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${option.label} look`}
                    accessibilityState={{ selected }}
                    haptic="selection"
                    onPress={() => setLook(option.id)}
                    scaleTo={0.97}
                    dimTo={0.92}
                    hitSlop={0}
                    style={[
                      styles.look,
                      {
                        backgroundColor: selected ? theme.colors.primary : theme.colors.surfaceAlt,
                        borderColor: selected ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                  >
                    <Text style={[theme.textStyles.bodyStrong, { color: selected ? theme.colors.onPrimary : theme.colors.text }]}>
                      {option.label}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>

            <Text style={[theme.textStyles.micro, { color: theme.colors.textMuted }]}>Gradient</Text>
            <View style={styles.swatches}>
              {GRADIENTS.map((option) => {
                const selected = option.id === gradient.id;
                return (
                  <PressableScale
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityLabel={option.label}
                    accessibilityState={{ selected }}
                    haptic="selection"
                    onPress={() => setGradient(option.id)}
                    scaleTo={0.94}
                    dimTo={0.9}
                    hitSlop={0}
                    style={styles.swatchCell}
                  >
                    <View style={[styles.swatchRing, { borderColor: selected ? theme.colors.primary : 'transparent' }]}>
                      <View style={styles.swatch}>
                        <FluidGradient colors={option.colors} width={64} height={64} animate={false} />
                      </View>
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
    borderRadius: RADIUS,
  },
  clip: {
    borderRadius: RADIUS,
    overflow: 'hidden',
    padding: PAD,
  },
  banner: {
    height: BANNER,
    borderRadius: 26,
    overflow: 'hidden',
  },
  bannerControls: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    height: 40,
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSlot: {
    position: 'absolute',
    left: PAD + 14,
    top: PAD + BANNER - AVATAR / 2 - RING,
  },
  avatarRing: {
    width: AVATAR + RING * 2,
    height: AVATAR + RING * 2,
    borderRadius: (AVATAR + RING * 2) / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 8,
  },
  bodyFull: {
    paddingTop: 8,
  },
  fullTop: {
    paddingTop: 6,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  scrim: {
    backgroundColor: 'rgba(0,0,0,0.16)',
  },
  identity: {
    gap: 4,
    paddingBottom: 20,
  },
  stats: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 20,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  statValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  // The two buttons sit one above the other, each the full width of the card, so they are easy to see and hit.
  ctaRow: {
    gap: 10,
    paddingBottom: 6,
  },
  cta: {
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  picker: {
    borderRadius: 32,
    padding: 20,
    gap: 14,
  },
  looks: {
    flexDirection: 'row',
    gap: 10,
  },
  look: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatches: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 14,
  },
  swatchCell: {
    width: '33.33%',
    alignItems: 'center',
    gap: 6,
  },
  swatchRing: {
    padding: 3,
    borderRadius: 40,
    borderWidth: 3,
  },
  swatch: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
  },
});
