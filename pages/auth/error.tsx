import { NextPage } from 'next';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Layout as DefaultLayout } from '../../components/layout/default';

interface ErrorInfo {
  message: string;
  hint?: string;
  action?: { label: string; href: string };
}

const errorMap: Record<string, ErrorInfo> = {
  CredentialsSignin: {
    message: 'Invalid email or password.',
    hint: 'Double-check your email address and password, then try again.',
    action: { label: 'Reset your password', href: '/auth/forgot-password' },
  },
  OAuthSignin: {
    message: 'Could not start sign in.',
    hint: 'There was a problem initiating the sign-in process. Please try again.',
  },
  OAuthCallback: {
    message: 'Sign in could not be completed.',
    hint: 'Something went wrong during authentication. Please try again.',
  },
  OAuthCreateAccount: {
    message: 'Could not create an account.',
    hint: 'There was a problem creating your account. Please try again or use email sign up.',
    action: { label: 'Sign up with email', href: '/auth/signup' },
  },
  EmailCreateAccount: {
    message: 'Could not create an account.',
    hint: 'There was a problem creating your account with this email.',
    action: { label: 'Try again', href: '/auth/signup' },
  },
  OAuthAccountNotLinked: {
    message: 'Email already in use.',
    hint: 'An account with this email already exists using a different sign-in method. Try signing in with email and password instead.',
    action: { label: 'Sign in with email', href: '/auth/signin' },
  },
  EmailSignin: {
    message: 'Could not send sign-in email.',
    hint: 'There was a problem sending the email. Check your address and try again.',
  },
  SessionRequired: {
    message: 'You must be signed in to access this page.',
    hint: 'Sign in to continue.',
    action: { label: 'Sign in', href: '/auth/signin' },
  },
  Callback: {
    message: 'Authentication callback failed.',
    hint: 'Something went wrong. Please try signing in again.',
  },
  Default: {
    message: 'An error occurred during sign in.',
    hint: 'Please try again. If the problem persists, contact support.',
  },
};

const AuthErrorPage: NextPage = () => {
  const router = useRouter();
  const { error } = router.query;
  const info = errorMap[(error as string) ?? 'Default'] ?? errorMap.Default;

  return (
    <DefaultLayout>
      <div className="min-h-screen flex items-center justify-center bg-cs-panel py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-cs-fg">
              Sign in failed
            </h2>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex gap-3">
              <svg className="h-5 w-5 text-red-400 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm font-medium text-red-800">{info.message}</p>
                {info.hint && (
                  <p className="mt-1 text-sm text-red-700">{info.hint}</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col space-y-3 text-center text-sm">
            {info.action && (
              <Link
                href={info.action.href}
                className="inline-block bg-primary text-white font-medium py-2 px-6 rounded-md hover:opacity-80"
              >
                {info.action.label}
              </Link>
            )}
            <Link href="/auth/signin" className="font-medium text-primary hover:opacity-80">
              Back to sign in
            </Link>
            <Link href="/auth/signup" className="text-cs-dim hover:text-cs-ghost">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AuthErrorPage;
