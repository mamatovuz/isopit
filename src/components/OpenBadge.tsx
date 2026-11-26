import { site } from '../config/site';
import { useOpenStatus } from '../hooks/useOpenStatus';
import { useI18n } from '../i18n/context';
import { fmt } from '../i18n/dictionaries';
import { cn } from '../lib/cn';

/** "Hozir ochiq · 21:30 gacha" — computed live in Asia/Tashkent time. */
export function OpenBadge({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const { state, isOpen, ready } = useOpenStatus();

  const detail =
    state === 'open'
      ? fmt(t.status.untilClose, { time: site.hours.close })
      : state === 'before'
        ? fmt(t.status.opensToday, { time: site.hours.open })
        : fmt(t.status.opensTomorrow, { time: site.hours.open });

  return (
    <span
      // pre-rendered HTML keeps the badge's space but hides the unknown status
      aria-hidden={ready ? undefined : true}
      className={cn(
        'inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm',
        !ready && 'invisible',
        className,
      )}
    >
      <span aria-hidden="true" className={cn('status-dot', isOpen && 'is-open')} />
      <span className="font-semibold text-white">{isOpen ? t.status.open : t.status.closed}</span>
      {compact ? null : <span className="text-white/65">· {detail}</span>}
    </span>
  );
}
