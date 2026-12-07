import { useAppUpdate } from '../hooks/useAppUpdate';

export function UpdatePrompt() {
  const { needRefresh, reload, dismiss } = useAppUpdate();

  if (!needRefresh) {
    return null;
  }

  return (
    <div className="update-prompt" role="status" aria-live="polite">
      <span>Có phiên bản mới.</span>
      <div className="update-prompt__actions">
        <button
          type="button"
          onClick={() => {
            void reload();
          }}
        >
          Tải lại
        </button>
        <button type="button" onClick={dismiss}>
          Để sau
        </button>
      </div>
    </div>
  );
}
