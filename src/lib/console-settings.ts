/**
 * @deprecated Prefer `useConfirm()` from `@/components/ui/ConfirmDialog`
 * for money-moving actions. Kept for non-money confirms until migrated.
 */
export function confirmDestructive(message: string): boolean {
  if (typeof window === "undefined") return true;
  return window.confirm(message);
}
