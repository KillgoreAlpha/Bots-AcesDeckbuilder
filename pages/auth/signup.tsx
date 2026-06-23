import { NextPage } from 'next';
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { Layout as DefaultLayout } from '../../components/layout/default';

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  [key: string]: string | undefined;
}

const SignupPage: NextPage = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [emailAlreadyExists, setEmailAlreadyExists] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const getPasswordChecks = (password: string) => ({
    length: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
  });

  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Username is required';
        break;
      case 'email':
        if (!value) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
        break;
      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 8) return 'Password must be at least 8 characters';
        break;
      case 'confirmPassword':
        if (!value) return 'Please confirm your password';
        if (value !== formData.password) return 'Passwords do not match';
        break;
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
    if (fieldErrors[name as keyof FieldErrors]) {
      setFieldErrors(prev => ({ ...prev, [name]: undefined }));
    }
    if (name === 'email') setEmailAlreadyExists(false);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: FieldErrors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      password: validateField('password', formData.password),
      confirmPassword: validateField('confirmPassword', formData.confirmPassword),
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setIsLoading(true);
    setFormError(null);
    setEmailAlreadyExists(false);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name || formData.email.split('@')[0],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          if (data.message?.toLowerCase().includes('username')) {
            setFieldErrors(prev => ({ ...prev, name: 'Username already taken' }));
          } else {
            setEmailAlreadyExists(true);
            setFieldErrors(prev => ({ ...prev, email: 'An account with this email already exists' }));
          }
        } else if (data.message?.toLowerCase().includes('username')) {
          setFieldErrors(prev => ({ ...prev, name: data.message }));
        } else if (data.message?.toLowerCase().includes('password')) {
          setFieldErrors(prev => ({ ...prev, password: data.message }));
        } else if (data.message?.toLowerCase().includes('email')) {
          setFieldErrors(prev => ({ ...prev, email: data.message }));
        } else {
          setFormError(data.message || 'Account creation failed. Please try again.');
        }
        return;
      }

      // Sign in immediately after account creation
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });
      if (result?.ok) {
        router.push('/');
      } else {
        setFormError('Account created but sign-in failed. Please sign in manually.');
      }
    } catch {
      setFormError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const passwordChecks = getPasswordChecks(formData.password);
  const showPasswordChecks = formData.password.length > 0;

  const inputClass = (hasError: boolean) =>
    `appearance-none block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-primary focus:border-primary sm:text-sm ${
      hasError
        ? 'border-red-400 bg-red-900/30 text-cs-fg placeholder:text-cs-dim focus:ring-red-400 focus:border-red-400'
        : 'border-cs-border bg-cs-surface text-cs-fg placeholder:text-cs-dim'
    }`;

  return (
    <DefaultLayout>
      <div className="min-h-screen flex items-center justify-center bg-cs-panel py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-cs-fg">
              Create your account
            </h2>
            <p className="mt-2 text-center text-sm text-cs-ghost">
              Start building your Bots and Aces decks today
            </p>
          </div>

          {/* Form-level error */}
          {formError && (
            <div className="bg-red-950/40 border border-red-800 rounded-md p-4 flex gap-3">
              <svg className="h-5 w-5 text-red-400 shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-700">{formError}</p>
            </div>
          )}

          <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
            <div className="space-y-4">
              {/* Username */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-cs-ghost mb-1">
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="username"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass(!!fieldErrors.name)}
                  placeholder="Your username"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-cs-ghost mb-1">
                  Email Address <span className="text-red-500">*</span>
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
                  <p className="mt-1 text-sm text-red-600">
                    {fieldErrors.email}
                    {emailAlreadyExists && (
                      <>
                        {' '}—{' '}
                        <Link href="/auth/signin" className="underline font-medium">
                          Sign in instead?
                        </Link>
                        {' '}or{' '}
                        <Link href="/auth/forgot-password" className="underline font-medium">
                          reset your password
                        </Link>
                      </>
                    )}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-cs-ghost mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={inputClass(!!fieldErrors.password)}
                    placeholder="At least 8 characters"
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
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.password}</p>
                )}
                {/* Password requirements checklist */}
                {showPasswordChecks && !fieldErrors.password && (
                  <ul className="mt-2 space-y-1">
                    {[
                      { met: passwordChecks.length, label: 'At least 8 characters' },
                      { met: passwordChecks.hasLetter, label: 'Contains a letter' },
                      { met: passwordChecks.hasNumber, label: 'Contains a number' },
                    ].map(({ met, label }) => (
                      <li key={label} className={`flex items-center gap-1.5 text-xs ${met ? 'text-green-600' : 'text-cs-dim'}`}>
                        <span>{met ? '✓' : '○'}</span>
                        {label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-cs-ghost mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass(!!fieldErrors.confirmPassword)}
                  placeholder="Confirm your password"
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.confirmPassword}</p>
                )}
                {!fieldErrors.confirmPassword && formData.confirmPassword && formData.confirmPassword === formData.password && (
                  <p className="mt-1 text-xs text-green-600">✓ Passwords match</p>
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
                  Creating Account...
                </>
              ) : 'Create Account'}
            </button>

            <div className="text-center">
              <p className="text-sm text-cs-ghost">
                Already have an account?{' '}
                <Link href="/auth/signin" className="font-medium text-primary hover:opacity-80">
                  Sign in
                </Link>
              </p>
            </div>
          </form>

          <p className="mt-4 text-center text-xs text-cs-dim">
            By creating an account, you agree to our{' '}
            <a href="#" className="text-primary hover:underline">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-primary hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default SignupPage;
