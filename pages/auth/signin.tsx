import { NextPage } from 'next';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { Layout as DefaultLayout } from '../../components/layout/default';

const SignInPage: NextPage = () => {
  const router = useRouter();
  const { message } = router.query;

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateField = (name: string, value: string): string | undefined => {
    if (name === 'email') {
      if (!value) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
    }
    if (name === 'password') {
      if (!value) return 'Password is required';
    }
    return undefined;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setFieldErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear field error as user types
    if (fieldErrors[name as keyof typeof fieldErrors]) {
      setFieldErrors(prev => ({ ...prev, [name]: undefined }));
    }
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields before submitting
    const emailError = validateField('email', formData.email);
    const passwordError = validateField('password', formData.password);
    if (emailError || passwordError) {
      setFieldErrors({ email: emailError, password: passwordError });
      return;
    }

    setIsLoading(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const callbackUrl = (router.query.callbackUrl as string) || '/deck-builder';

      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        callbackUrl,
        redirect: false,
      });

      if (result?.ok && !result.error) {
        // Hard navigation ensures the session cookie is fully recognised
        window.location.href = callbackUrl;
        return;
      }

      // Map NextAuth error codes / messages to user-friendly copy
      const raw = result?.error ?? '';
      if (
        raw.toLowerCase().includes('no account') ||
        raw.toLowerCase().includes('not found')
      ) {
        setFieldErrors({ email: 'No account found with this email address' });
      } else if (
        raw.toLowerCase().includes('invalid password') ||
        raw.toLowerCase().includes('password')
      ) {
        setFieldErrors({ password: 'Incorrect password' });
        setFormError('Incorrect password. Try again or reset your password below.');
      } else if (
        raw.toLowerCase().includes('required') ||
        raw === 'CredentialsSignin'
      ) {
        setFormError('Invalid email or password. Please check your credentials and try again.');
      } else {
        setFormError('Sign in failed. Please try again.');
      }
    } catch {
      setFormError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `appearance-none block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary focus:border-primary sm:text-sm ${
      hasError
        ? 'border-red-400 bg-red-900/30 text-cs-fg placeholder:text-cs-dim focus:ring-red-400 focus:border-red-400'
        : 'border-cs-border bg-cs-surface text-cs-fg placeholder:text-cs-dim'
    }`;

  return (
    <DefaultLayout>
      <div className="min-h-screen flex items-center justify-center bg-cs-deep py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-cs-fg">
              Sign in to your account
            </h2>
            <p className="mt-2 text-center text-sm text-cs-ghost">
              Or{' '}
              <Link href="/auth/signup" className="font-medium text-primary hover:opacity-80">
                create a new account
              </Link>
            </p>
          </div>

          {/* Success message (e.g. after password reset) */}
          {message && (
            <div className="bg-cs-surface border border-green-600 rounded-md p-4">
              <p className="text-sm text-green-800">{message}</p>
            </div>
          )}

          {/* Account suspended error */}
          {router.query.error === 'AccountSuspended' && (
            <div className="bg-red-900/30 border border-red-500/40 rounded-lg p-3 text-red-300 text-sm">
              Your account has been suspended.
            </div>
          )}

          {/* Form-level error */}
          {formError && (
            <div className="bg-red-950/40 border border-red-800 rounded-md p-4 flex gap-3">
              <svg className="h-5 w-5 text-red-400 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-400">{formError}</p>
            </div>
          )}

          {/* Sign In Form */}
          <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
            <div className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-cs-ghost mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass(!!fieldErrors.email)}
                  placeholder="your@email.com"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="password" className="block text-sm font-medium text-cs-ghost">
                    Password
                  </label>
                  <Link href="/auth/forgot-password" className="text-sm text-primary hover:opacity-80">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass(!!fieldErrors.password)}
                    placeholder="Your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm text-cs-dim hover:text-cs-ghost"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-sm text-red-600">
                    {fieldErrors.password}{' '}
                    {fieldErrors.password === 'Incorrect password' && (
                      <Link href="/auth/forgot-password" className="underline">
                        Reset it?
                      </Link>
                    )}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-cs-muted disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing In...
                </>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="text-center">
            <p className="text-sm text-cs-ghost">
              Don&apos;t have an account?{' '}
              <Link href="/auth/signup" className="font-medium text-primary hover:opacity-80">
                Sign up for free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default SignInPage;
