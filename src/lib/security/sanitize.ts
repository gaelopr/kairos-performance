const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const BIDI_CONTROL_REGEX = /[\u202A-\u202E\u2066-\u2069]/g;
const SCRIPT_TAG_REGEX = /<\s*\/?\s*script\b[^>]*>/gi;
const DANGEROUS_HTML_TAG_REGEX = /<\/?\s*(?:iframe|object|embed|svg|math|link|style|meta|base|form)\b[^>]*>/gi;
const EVENT_HANDLER_REGEX = /\bon[a-z]+\s*=/gi;
const DANGEROUS_URI_REGEX = /\b(?:javascript|vbscript|data:text\/html)\s*:/gi;

export function sanitizeUserText(raw: string, maxLength = 2000): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(CONTROL_CHAR_REGEX, '')
    .replace(BIDI_CONTROL_REGEX, '')
    .replace(SCRIPT_TAG_REGEX, '')
    .replace(DANGEROUS_HTML_TAG_REGEX, '')
    .replace(EVENT_HANDLER_REGEX, '')
    .replace(DANGEROUS_URI_REGEX, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeSingleLineText(raw: string, maxLength = 240): string {
  return sanitizeUserText(raw, maxLength)
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function sanitizeMultilineText(raw: string, maxLength = 4000): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(CONTROL_CHAR_REGEX, '')
    .replace(BIDI_CONTROL_REGEX, '')
    .replace(SCRIPT_TAG_REGEX, '')
    .replace(DANGEROUS_HTML_TAG_REGEX, '')
    .replace(EVENT_HANDLER_REGEX, '')
    .replace(DANGEROUS_URI_REGEX, '')
    .replace(/[<>]/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}
