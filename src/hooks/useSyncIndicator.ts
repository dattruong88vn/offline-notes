import type { SyncState } from 'dexie-cloud-addon';

import { useCloudAuth } from './useCloudAuth';
import { useOnlineStatus } from './useOnlineStatus';
import { useSyncStatus } from './useSyncStatus';

export type SyncIndicator = 'signed-out' | 'offline' | 'syncing' | 'synced' | 'error';

export interface SyncIndicatorView {
  indicator: SyncIndicator;
  label: string;
}

const SYNC_LABELS: Record<SyncIndicator, string> = {
  'signed-out': 'Chưa đăng nhập',
  offline: 'Offline',
  syncing: 'Đang đồng bộ',
  synced: 'Đã đồng bộ',
  error: 'Lỗi đồng bộ',
};

function mapPhase(phase: SyncState['phase']): SyncIndicator {
  switch (phase) {
    case 'offline':
      return 'offline';
    case 'initial':
    case 'not-in-sync':
    case 'pushing':
    case 'pulling':
      return 'syncing';
    case 'in-sync':
      return 'synced';
    case 'error':
      return 'error';
    default: {
      const unreachable: never = phase;
      return unreachable;
    }
  }
}

/** Thứ tự ưu tiên: chưa đăng nhập → offline (trình duyệt) → phase của sync. */
export function resolveSyncIndicator(
  isLoggedIn: boolean,
  isOnline: boolean,
  syncState: SyncState | undefined,
): SyncIndicator {
  if (!isLoggedIn) {
    return 'signed-out';
  }
  if (!isOnline) {
    return 'offline';
  }
  return syncState ? mapPhase(syncState.phase) : 'syncing';
}

/** Trả về null khi auth còn đang tải (chưa biết đã đăng nhập hay chưa). */
export function useSyncIndicator(): SyncIndicatorView | null {
  const { isLoading, isLoggedIn } = useCloudAuth();
  const isOnline = useOnlineStatus();
  const syncState = useSyncStatus();

  if (isLoading) {
    return null;
  }

  const indicator = resolveSyncIndicator(isLoggedIn, isOnline, syncState);
  return { indicator, label: SYNC_LABELS[indicator] };
}
