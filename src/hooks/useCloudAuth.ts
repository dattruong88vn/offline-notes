import { useCallback, useState } from 'react';
import { useObservable } from 'dexie-react-hooks';
import type { UserLogin } from 'dexie-cloud-addon';

import { db } from '../db';

interface UseCloudAuthResult {
  user: UserLogin | undefined;
  /** true khi addon còn đang đọc user từ IndexedDB — chưa biết đã đăng nhập hay chưa. */
  isLoading: boolean;
  isLoggedIn: boolean;
  email: string | undefined;
  isPending: boolean;
  error: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

/** Người dùng tự hủy hộp thoại OTP (AbortError) hoặc hủy xác nhận đăng xuất — không phải lỗi. */
function isUserCancellation(err: unknown): boolean {
  return err instanceof Error && (err.name === 'AbortError' || /cancel/i.test(err.message));
}

export function useCloudAuth(): UseCloudAuthResult {
  const user = useObservable(db.cloud.currentUser);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (action: () => Promise<void>, fallback: string) => {
    setError(null);
    setIsPending(true);
    try {
      await action();
    } catch (err: unknown) {
      if (!isUserCancellation(err)) {
        setError(fallback);
      }
    } finally {
      setIsPending(false);
    }
  }, []);

  const login = useCallback(() => run(() => db.cloud.login(), 'Không thể đăng nhập'), [run]);
  const logout = useCallback(() => run(() => db.cloud.logout(), 'Không thể đăng xuất'), [run]);

  return {
    user,
    isLoading: user === undefined || user.isLoading === true,
    isLoggedIn: user?.isLoggedIn === true,
    email: user?.email,
    isPending,
    error,
    login,
    logout,
  };
}
