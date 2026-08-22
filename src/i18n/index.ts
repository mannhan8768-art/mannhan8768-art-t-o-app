import vi from './locales/vi.json';

export { vi };

/**
 * Format string with placeholder replacements.
 * Example: t('dashboard.lessonsCountFormat', { total: 10 })
 */
export function formatString(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  let result = template;
  for (const [key, value] of Object.entries(params)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value));
  }
  return result;
}

export function t(keyPath: string, params?: Record<string, string | number>): string {
  const keys = keyPath.split('.');
  let current: any = vi;

  for (const k of keys) {
    if (current && typeof current === 'object' && k in current) {
      current = current[k];
    } else {
      console.warn(`Translation key missing: ${keyPath}`);
      return keyPath;
    }
  }

  if (typeof current === 'string') {
    return formatString(current, params);
  }

  return keyPath;
}
