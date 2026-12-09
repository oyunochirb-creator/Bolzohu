import { InvitationData } from '../types/bolzoo.ts';
import { ACTIVITY_OPTIONS, FOOD_OPTIONS, COLOR_THEMES, PURPOSES } from '../data/bolzooData.ts';

const B64_PREFIX = 'b64_';

function toUrlSafeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromUrlSafeBase64(encoded: string): string {
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes an InvitationData object into a compact URL-safe token
 * so any recipient on any browser/device can open the exact live invitation.
 */
export function encodeInvitationPayload(invitation: InvitationData): string {
  const compactPayload = {
    i: invitation.id,
    p: invitation.purpose,
    c: invitation.crushName,
    s: invitation.senderName,
    n: invitation.nickname || '',
    e: invitation.recipientEmail || '',
    t: invitation.colorTheme,
    mt: invitation.musicType,
    yq: invitation.youtubeQuery,
    mi: invitation.musicTrackId,
    mtitle: invitation.musicTitle,
    fe: invitation.floatingEffect,
    h: invitation.headline,
    msg: invitation.message,
    rc: invitation.letRecipientChooseDate,
    sd: invitation.suggestedDateDay || invitation.dateDay || '',
    st: invitation.suggestedDateTime || invitation.dateTime || '',
    f: invitation.selectedFoods,
    a: invitation.selectedActivities,
    ca: invitation.createdAt,
  };

  return `${B64_PREFIX}${toUrlSafeBase64(JSON.stringify(compactPayload))}`;
}

/**
 * Decodes an invitation token from URL hash (#invite=b64_... or #d=...)
 * or query string (?invite=b64_...).
 */
export function decodeInvitationFromUrl(hash: string, search = ''): {
  invitation: InvitationData | null;
  legacyId: string | null;
} {
  let token = '';

  if (hash.startsWith('#invite=')) {
    token = decodeURIComponent(hash.slice('#invite='.length));
  } else if (hash.startsWith('#d=')) {
    token = decodeURIComponent(hash.slice('#d='.length));
  } else if (search) {
    const params = new URLSearchParams(search);
    token = params.get('invite') || params.get('d') || '';
  }

  if (!token) {
    return { invitation: null, legacyId: null };
  }

  if (!token.startsWith(B64_PREFIX)) {
    return { invitation: null, legacyId: token };
  }

  try {
    const rawJson = fromUrlSafeBase64(token.slice(B64_PREFIX.length));
    const parsed = JSON.parse(rawJson);

    const fallbackPurpose = PURPOSES[0];
    const invitation: InvitationData = {
      id: typeof parsed.i === 'string' && parsed.i ? parsed.i : `date_${Date.now()}`,
      purpose: parsed.p || fallbackPurpose.id,
      crushName: parsed.c || 'Миний Crush',
      senderName: parsed.s || 'Нууц бишрэгч',
      nickname: parsed.n || '',
      recipientEmail: parsed.e || '',
      colorTheme: parsed.t || COLOR_THEMES[0].id,
      musicType: parsed.mt === 'preset' ? 'preset' : 'youtube',
      youtubeQuery: parsed.yq || '',
      musicTrackId: parsed.mi || 'lofi_love',
      musicTitle: parsed.mtitle || '',
      floatingEffect: parsed.fe || 'hearts',
      headline: parsed.h || fallbackPurpose.defaultHeadline,
      message: parsed.msg || fallbackPurpose.defaultMessage,
      letRecipientChooseDate: typeof parsed.rc === 'boolean' ? parsed.rc : true,
      suggestedDateDay: parsed.sd || '',
      suggestedDateTime: parsed.st || '',
      dateDay: parsed.sd || '',
      dateTime: parsed.st || '',
      selectedFoods: Array.isArray(parsed.f) ? parsed.f : [],
      selectedActivities: Array.isArray(parsed.a) ? parsed.a : [],
      createdAt: typeof parsed.ca === 'number' ? parsed.ca : Date.now(),
    };

    return { invitation, legacyId: invitation.id };
  } catch {
    return { invitation: null, legacyId: null };
  }
}

export function buildShareUrl(invitation: InvitationData): string {
  const token = encodeInvitationPayload(invitation);
  return `${window.location.origin}${window.location.pathname}#invite=${token}`;
}

export interface EmailInvitationContent {
  recipientEmail: string;
  recipientGreeting: string;
  subject: string;
  body: string;
  activityNames: string[];
  foodNames: string[];
  dateSummary: string;
  mailtoUrl: string;
  gmailUrl: string;
}

/**
 * Formats the invitation email strictly starting from
 * "Сайн уу, {Crush} минь," down through the list of things to do together ("Хамт хийх зүйлсийн жагсаалт"),
 * plus a direct link to open the interactive "Шууд харагдац" view.
 */
export function buildEmailInvitationContent(
  invitation: InvitationData,
  shareUrl: string
): EmailInvitationContent {
  const recipientDisplay = invitation.nickname
    ? `${invitation.nickname} (${invitation.crushName})`
    : invitation.crushName || 'Миний Crush';

  const recipientGreeting = `Сайн уу, ${recipientDisplay} минь,`;

  const activityNames = invitation.selectedActivities
    .map((id) => ACTIVITY_OPTIONS.find((a) => a.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => `${item.emoji} ${item.name}`);

  const foodNames = invitation.selectedFoods
    .map((id) => FOOD_OPTIONS.find((f) => f.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => `${item.emoji} ${item.name}`);

  const dateSummary = invitation.letRecipientChooseDate
    ? 'Уулзах өдөр, цагаа чи өөрөө сонгоорой 🌸'
    : [invitation.suggestedDateDay || invitation.dateDay, invitation.suggestedDateTime || invitation.dateTime]
        .filter(Boolean)
        .join(' · ') || 'Тохиролцох боломжтой';

  const activitiesSection =
    activityNames.length > 0
      ? activityNames.map((name, idx) => `  ${idx + 1}. ${name}`).join('\n')
      : '  1. 🎬 Хамт кино үзэж цагийг гоё өнгөрөөх';

  const foodsSection =
    foodNames.length > 0
      ? `\n\nХамт идэх хоол, амттан:\n${foodNames.map((name) => `  • ${name}`).join('\n')}`
      : '';

  const body = [
    recipientGreeting,
    '',
    invitation.headline,
    '',
    invitation.message,
    '',
    `Хайрласан: ${invitation.senderName} 💖`,
    '',
    '━━━━━━━━━━━━━━━━━━━━━━',
    'Хамт хийх зүйлсийн жагсаалт:',
    activitiesSection + foodsSection,
    '',
    `Уулзах хугацаа: ${dateSummary}`,
    '━━━━━━━━━━━━━━━━━━━━━━',
    '',
    'Урилгаа шууд нээж өдөр, цагаа сонгох бол энд дарна уу 👇',
    shareUrl,
  ].join('\n');

  const recipientEmail = (invitation.recipientEmail || '').trim();
  const subject = `💌 ${invitation.senderName}-с чамд зориулсан онцгой урилга: ${invitation.headline}`;

  const mailtoUrl = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    recipientEmail
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return {
    recipientEmail,
    recipientGreeting,
    subject,
    body,
    activityNames,
    foodNames,
    dateSummary,
    mailtoUrl,
    gmailUrl,
  };
}
