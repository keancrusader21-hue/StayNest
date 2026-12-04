import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#0b7a55',
  dark: '#053d2e',
  bg: '#f3f7f5',
  card: '#ffffff',
  text: '#0f1f1a',
  muted: '#64748b',
  border: '#e3ebe7',
  accent: '#f5b301',
};

export const spacing = { sm: 8, md: 16, lg: 24 };

const softShadow = {
  shadowColor: '#0f3d2e',
  shadowOpacity: 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 2,
};

// Bottom tab bar look (used by all tab navigators)
export const tabBarStyle = {
  height: 66,
  paddingTop: 6,
  paddingBottom: 10,
  backgroundColor: '#ffffff',
  borderTopWidth: 0,
  shadowColor: '#0f3d2e',
  shadowOpacity: 0.12,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: -3 },
  elevation: 14,
};

export const common = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.md },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: spacing.sm, letterSpacing: -0.3 },
  text: { fontSize: 15, lineHeight: 21, color: colors.text, marginBottom: 4 },
  muted: { fontSize: 14, lineHeight: 20, color: colors.muted },
  card: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
    ...softShadow,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 2 },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginTop: 12,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  buttonOutline: {
    backgroundColor: colors.card,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '700', fontSize: 15 },
  buttonOutlineText: { color: colors.primary, textAlign: 'center', fontWeight: '700', fontSize: 15 },
});
