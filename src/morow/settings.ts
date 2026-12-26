export type MorowReadProtectionMode = 'off' | 'all' | 'selected';

export type MorowIconId = string;

export interface MorowCustomTheme {
  id: string;
  name: string;
  accent: string;
  outgoing?: string;
}

export interface MorowSettings {
  localPremium: boolean;
  hideSponsored: boolean;
  readProtection: MorowReadProtectionMode;
  protectedChatIds: string[];
  readReceiptDelaySeconds: number;
  keepDeleted: boolean;
  keepEdited: boolean;
  cleanLinks: boolean;
  blockTrackers: boolean;
  confirmExternalLinks: boolean;
  autoCleanPaste: boolean;
  compactChats: boolean;
  squareAvatars: boolean;
  hideChatAvatars: boolean;
  hideOnline: boolean;
  hideStories: boolean;
  hideBadges: boolean;
  hideFolderTabs: boolean;
  monoFont: boolean;
  boldMessages: boolean;
  uppercaseSenderNames: boolean;
  underlineLinks: boolean;
  blurMedia: boolean;
  hideOwnMessages: boolean;
  hideReactions: boolean;
  glassEnabled: boolean;
  glassBlurRadius: number;
  glassTintAlpha: number;
  glassBorderAlpha: number;
  avatarCornerPercent: number;
  bubbleCornerRadius: number;
  sectionCornerRadius: number;
  dotUnreadBadge: boolean;
  minimalChatHeader: boolean;
  reduceHeavyAnimations: boolean;
  themeId: string;
  customThemes: MorowCustomTheme[];
  iconId: MorowIconId;
}

export const DEFAULT_MOROW_THEME_ID = 'default';
export const MOROW_SETTINGS_VERSION = 1;

export function createDefaultMorowSettings(): MorowSettings {
  return {
    localPremium: false,
    hideSponsored: false,
    readProtection: 'off',
    protectedChatIds: [],
    readReceiptDelaySeconds: 0,
    keepDeleted: false,
    keepEdited: false,
    cleanLinks: false,
    blockTrackers: false,
    confirmExternalLinks: false,
    autoCleanPaste: false,
    compactChats: false,
    squareAvatars: false,
    hideChatAvatars: false,
    hideOnline: false,
    hideStories: false,
    hideBadges: false,
    hideFolderTabs: false,
    monoFont: false,
    boldMessages: false,
    uppercaseSenderNames: false,
    underlineLinks: false,
    blurMedia: false,
    hideOwnMessages: false,
    hideReactions: false,
    glassEnabled: true,
    glassBlurRadius: 18,
    glassTintAlpha: 72,
    glassBorderAlpha: 22,
    avatarCornerPercent: 50,
    bubbleCornerRadius: 16,
    sectionCornerRadius: 16,
    dotUnreadBadge: false,
    minimalChatHeader: false,
    reduceHeavyAnimations: false,
    themeId: DEFAULT_MOROW_THEME_ID,
    customThemes: [],
    iconId: 'morow',
  };
}

function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function normalizeMorowSettings(value: Partial<MorowSettings> | undefined): MorowSettings {
  const defaults = createDefaultMorowSettings();
  if (!value || typeof value !== 'object') {
    return defaults;
  }

  return {
    ...defaults,
    ...value,
    glassBlurRadius: clampNumber(value.glassBlurRadius, defaults.glassBlurRadius, 0, 40),
    glassTintAlpha: clampNumber(value.glassTintAlpha, defaults.glassTintAlpha, 15, 98),
    glassBorderAlpha: clampNumber(value.glassBorderAlpha, defaults.glassBorderAlpha, 0, 100),
    avatarCornerPercent: clampNumber(value.avatarCornerPercent, defaults.avatarCornerPercent, 0, 50),
    bubbleCornerRadius: clampNumber(value.bubbleCornerRadius, defaults.bubbleCornerRadius, 6, 26),
    sectionCornerRadius: clampNumber(value.sectionCornerRadius, defaults.sectionCornerRadius, 8, 24),
    protectedChatIds: Array.isArray(value.protectedChatIds) ? value.protectedChatIds : defaults.protectedChatIds,
    customThemes: Array.isArray(value.customThemes) ? value.customThemes : defaults.customThemes,
  };
}
