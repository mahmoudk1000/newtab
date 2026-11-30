const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/**
 * Start the live clock. The `is24Hour` callback is read on every tick so the
 * format can be toggled at runtime. Returns the update function so callers
 * can refresh the display immediately after a settings change.
 */
export function startClock(
  clockEl: HTMLElement,
  dateEl: HTMLElement,
  is24Hour: () => boolean,
  intervalMs = 15_000,
): () => void {
  const update = (): void => {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    let suffix = '';
    if (!is24Hour()) {
      suffix = hours >= 12 ? ' PM' : ' AM';
      hours = hours % 12 || 12;
    }
    clockEl.textContent = `${String(hours).padStart(2, '0')}:${minutes}${suffix}`;
    dateEl.textContent = `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]}`;
  };

  update();
  window.setInterval(update, intervalMs);
  return update;
}
