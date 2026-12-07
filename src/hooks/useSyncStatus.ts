import { useObservable } from 'dexie-react-hooks';
import type { SyncState } from 'dexie-cloud-addon';

import { db } from '../db';

export function useSyncStatus(): SyncState | undefined {
  return useObservable(db.cloud.syncState);
}
