import { GetServerSideProps, NextPage } from 'next';
import { getToken } from 'next-auth/jwt';
import { useCallback, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';
import { Layout } from '../components/layout/default';

async function getCroppedImg(
  imageSrc: string,
  pixelCrop: { x: number; y: number; width: number; height: number }
): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const SIZE = 512;
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, SIZE, SIZE);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    image.onerror = () => reject(new Error('Failed to load image'));
    image.src = imageSrc;
  });
}

interface AccountPageProps {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
}

const AccountPage: NextPage<AccountPageProps> = ({ user }) => {
  // Avatar state
  const [avatarSrc, setAvatarSrc] = useState<string | null>(user.image);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const dicebearFallback = `https://api.dicebear.com/9.x/adventurer/svg?seed=${user.id}`;
  const displayAvatar = avatarSrc ?? dicebearFallback;

  const [name, setName] = useState(user.name ?? '');
  const [email, setEmail] = useState(user.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const [profileStatus, setProfileStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileStatus(null);

    try {
      const res = await fetch('/api/account/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      setProfileStatus({ type: res.ok ? 'success' : 'error', message: data.message });
    } catch {
      setProfileStatus({ type: 'error', message: 'Something went wrong. Please try again.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: 'error', message: 'New passwords do not match' });
      return;
    }

    setPasswordLoading(true);

    try {
      const res = await fetch('/api/account/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordStatus({ type: 'success', message: data.message });
      } else {
        setPasswordStatus({ type: 'error', message: data.message });
      }
    } catch {
      setPasswordStatus({ type: 'error', message: 'Something went wrong. Please try again.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      window.bus.publish('alert', { type: 'error', message: 'Please choose an image under 10 MB' });
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setRawImageSrc(reader.result as string);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const onCropComplete = useCallback((_: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleConfirmCrop = async () => {
    if (!rawImageSrc || !croppedAreaPixels) return;
    setAvatarUploading(true);
    try {
      const cropped = await getCroppedImg(rawImageSrc, croppedAreaPixels);
      const res = await fetch('/api/account/upload-avatar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: cropped }),
      });
      const data = await res.json();
      if (!res.ok) {
        window.bus.publish('alert', { type: 'error', message: data.message || 'Upload failed' });
        return;
      }
      setAvatarSrc(data.image);
      setCropModalOpen(false);
      window.location.reload();
    } catch {
      window.bus.publish('alert', { type: 'error', message: 'Upload failed. Please try again.' });
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      const res = await fetch('/api/account/remove-avatar', { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        window.bus.publish('alert', { type: 'error', message: data.message || 'Remove failed' });
        return;
      }
      setAvatarSrc(null);
      window.location.reload();
    } catch {
      window.bus.publish('alert', { type: 'error', message: 'Remove failed. Please try again.' });
    }
  };

  const inputClass =
    'appearance-none block w-full px-3 py-2 border border-cs-border rounded-md bg-cs-surface text-cs-fg placeholder:text-cs-dim focus:outline-none focus:ring-primary focus:border-primary sm:text-sm';

  const StatusBanner = ({ status }: { status: { type: 'success' | 'error'; message: string } }) => (
    <div
      className={`rounded-md p-3 text-sm ${
        status.type === 'success'
          ? 'bg-cs-surface border border-green-600 text-green-400'
          : 'bg-red-950/40 border border-red-800 text-red-400'
      }`}
    >
      {status.message}
    </div>
  );

  return (
    <Layout>
      <div className="max-w-lg mx-auto py-10 space-y-8">
        <h1 className="text-2xl font-bold text-cs-fg">Account Management</h1>

        {/* Profile Photo section */}
        <section className="bg-cs-panel rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-cs-fg mb-4">Profile Photo</h2>
          <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-cs-surface shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={displayAvatar} alt="Your avatar" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-sm font-medium text-white bg-primary rounded hover:opacity-80"
              >
                Change Photo
              </button>
              {avatarSrc && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="px-4 py-2 text-sm font-medium text-red-500 bg-cs-surface rounded hover:bg-cs-raised"
                >
                  Remove Photo
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={onFileChange}
            />
          </div>
        </section>

        {/* Crop modal */}
        {cropModalOpen && rawImageSrc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <div className="bg-cs-panel rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden">
              <div className="p-4 border-b border-cs-border">
                <h3 className="text-lg font-semibold text-cs-fg">Crop Photo</h3>
              </div>
              <div className="relative h-72 bg-cs-deep">
                <Cropper
                  image={rawImageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>
              <div className="px-6 py-4 flex items-center gap-3">
                <span className="text-sm text-cs-dim">Zoom</span>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1"
                />
              </div>
              <div className="px-6 pb-6 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setCropModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-cs-ghost bg-cs-surface rounded hover:bg-cs-raised"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCrop}
                  disabled={avatarUploading}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary rounded hover:opacity-80 disabled:opacity-50"
                >
                  {avatarUploading ? 'Uploading...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Profile section */}
        <section className="bg-cs-panel rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-cs-fg mb-4">Profile</h2>
          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-cs-ghost mb-1">
                Display Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-cs-ghost mb-1">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="your@email.com"
              />
            </div>
            {profileStatus && <StatusBanner status={profileStatus} />}
            <button
              type="submit"
              disabled={profileLoading}
              className="w-full py-2 px-4 rounded-md text-sm font-medium text-white bg-primary hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-cs-muted disabled:cursor-not-allowed"
            >
              {profileLoading ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        {/* Password section */}
        <section className="bg-cs-panel rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-cs-fg mb-4">Change Password</h2>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-cs-ghost mb-1">
                Current Password
              </label>
              <input
                id="currentPassword"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputClass}
                placeholder="Enter current password"
              />
            </div>
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-cs-ghost mb-1">
                New Password
              </label>
              <input
                id="newPassword"
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-cs-ghost mb-1">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
                placeholder="Repeat new password"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords(!showPasswords)}
              className="text-xs text-cs-dim hover:text-cs-ghost"
            >
              {showPasswords ? 'Hide' : 'Show'} passwords
            </button>
            {passwordStatus && <StatusBanner status={passwordStatus} />}
            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full py-2 px-4 rounded-md text-sm font-medium text-white bg-primary hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-cs-muted disabled:cursor-not-allowed"
            >
              {passwordLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </Layout>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const token = await getToken({ req: context.req, cookieName: 'next-auth.session-token' });

  if (!token?.id) {
    return {
      redirect: {
        destination: `/auth/signin?callbackUrl=/account`,
        permanent: false,
      },
    };
  }

  const { default: prisma } = await import('../lib/prisma');
  const user = await prisma.user.findUnique({
    where: { id: token.id as string },
    select: { id: true, name: true, email: true, image: true },
  });

  if (!user) {
    return { notFound: true };
  }

  return { props: { user } };
};

export default AccountPage;
