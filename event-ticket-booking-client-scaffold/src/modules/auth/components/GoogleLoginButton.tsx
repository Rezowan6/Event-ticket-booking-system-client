'use client';

import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { useRouter } from 'next/navigation';

import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { getSafeReturnTo } from '@/modules/auth/utils/safe-return-to';
import { appToast } from '@/shared/components/feedback/toast';

export function GoogleLoginButton() {
  const router = useRouter();
  const { googleLogin } = useAuthActions();
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? '';

  const handleCredential = async (response: CredentialResponse) => {
    if (!response.credential) {
      appToast.error(new Error('Google did not return an ID token. Please try again.'));
      return;
    }

    try {
      // The backend verifies the ID token and decides the authenticated identity.
      await googleLogin.mutateAsync({ idToken: response.credential });

      const returnTo = new URLSearchParams(window.location.search).get('returnTo');
      router.replace(getSafeReturnTo(returnTo));
    } catch {
      // The mutation onError handler displays the normalized API error.
    }
  };

  if (!googleClientId) {
    return (
      <p
        role="status"
        className="text-muted rounded-xl border border-dashed border-border p-3 text-center text-xs"
      >
        Google sign-in is not configured. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable it.
      </p>
    );
  }

  return (
    <div
      className={googleLogin.isPending ? 'pointer-events-none opacity-60' : ''}
      aria-busy={googleLogin.isPending}
    >
      <GoogleLogin
        onSuccess={handleCredential}
        onError={() => {
          appToast.error(new Error('Google sign-in could not be completed. Please try again.'));
        }}
        onNonOAuthError={(error) => {
          if (error.type === 'popup_closed') {
            appToast.info('Google sign-in was cancelled.');
            return;
          }

          appToast.error(
            new Error('The Google sign-in popup could not be opened. Please try again.'),
          );
        }}
        onScriptLoadError={() => {
          appToast.error(new Error('Google sign-in could not load. Check your connection.'));
        }}
        theme="outline"
        size="large"
        shape="rectangular"
        text="continue_with"
        width="100%"
        useOneTap={false}
      />
      {googleLogin.isPending ? (
        <p role="status" className="text-muted mt-2 text-center text-xs">
          Signing in with Google...
        </p>
      ) : null}
    </div>
  );
}
