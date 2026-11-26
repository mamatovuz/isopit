import uz from './uz.json';
import ru from './ru.json';
import type { Lang } from '../config/site';

export type Dict = typeof uz;

/** `ru` must have exactly the same shape as `uz` — TypeScript checks it here. */
export const dictionaries: Record<Lang, Dict> = { uz, ru };

export const LANGS: Lang[] = ['uz', 'ru'];

/** Replaces `{name}` placeholders: fmt('до {time}', { time: '21:30' }) */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}
