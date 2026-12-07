import { useRegisterSW } from 'virtual:pwa-register/react';

export interface AppUpdate {
  needRefresh: boolean;
  reload: () => Promise<void>;
  dismiss: () => void;
}

export function useAppUpdate(): AppUpdate {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error: unknown) {
      console.error('Đăng ký service worker thất bại', error);
    },
  });

  return {
    needRefresh,
    reload: () => updateServiceWorker(true),
    dismiss: () => {
      setNeedRefresh(false);
    },
  };
}
