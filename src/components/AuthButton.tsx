import { useCloudAuth } from '../hooks/useCloudAuth';

export function AuthButton() {
  const { isLoading, isLoggedIn, email, isPending, error, login, logout } = useCloudAuth();

  if (isLoading) {
    return null;
  }

  return (
    <div className="auth-button">
      {isLoggedIn ? (
        <>
          <span className="auth-button__email">{email}</span>
          <button
            type="button"
            aria-label="Đăng xuất khỏi tài khoản"
            disabled={isPending}
            onClick={() => {
              void logout();
            }}
          >
            Đăng xuất
          </button>
        </>
      ) : (
        <button
          type="button"
          aria-label="Đăng nhập để đồng bộ ghi chú"
          disabled={isPending}
          onClick={() => {
            void login();
          }}
        >
          Đăng nhập
        </button>
      )}
      {error && (
        <p className="auth-button__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
