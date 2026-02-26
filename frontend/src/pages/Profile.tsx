import type React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { useCallback, useEffect, useState } from 'react';
import { getProfile } from '../api/user';
import type { UserPublic } from '../types/user';
import { useAuth } from '../context/AuthContext/AuthContext';
import { Loader } from '../components/Loader';

const DEFAULT_USER: UserPublic = {
  id: '',
  email: '',
  name: '',
  emailConfirmed: false,
  activity: {
    albumsSaved: 0,
    ratings: {
      album: { average: 0, count: 0 },
      tracks: { average: 0, count: 0 },
    },
  },
};

const normalizeAvg = (avg: number) => (avg / 2).toFixed(2);

const Profile: React.FC = () => {
  const { logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserPublic>(DEFAULT_USER);

  const fetchData = useCallback(async () => {
    try {
      const data = await getProfile();
  
      if (!data) {
        await logout();
        return;
      }
  
      setUser(data);
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || !user) {
    return (
      <div className="w-full my-10">
        <Loader />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Manage your account and view your activity.
        </p>
      </div>
      <section className="bg-zinc-800/60 border border-zinc-700/50 rounded-lg p-6 space-y-6">
        <h2 className="text-lg font-medium">Account Information</h2>
        <div className="space-y-4 text-sm">
          <div>
            <p className="text-zinc-400">Name</p>
            <p className="text-zinc-100">{user.name}</p>
          </div>
          <div>
            <p className="text-zinc-400">Email</p>
            <div className="flex items-center gap-3">
              <p className="text-zinc-100">{user.email}</p>
              <span
                className={`text-xs px-2 py-1 rounded ${user.emailConfirmed ? 'bg-emerald-600/20 text-emerald-400' : 'bg-red-600/20 text-red-400'}`}
              >
                {user.emailConfirmed ? 'Verified' : 'Unverified'}
              </span>
              {!user.emailConfirmed ? (
                <Link
                  to="/verify-email"
                  className="text-sm text-zinc-300 hover:text-zinc-100 underline underline-offset-4"
                >
                  Verify now
                </Link>
              ) : null}
            </div>
          </div>
        </div>
        <div className="pt-4 border-t border-zinc-700">
          <Link
            to="/change-password"
            className="text-sm text-zinc-300 hover:text-zinc-100 underline underline-offset-4"
          >
            Change password
          </Link>
        </div>
      </section>
      <section className="bg-zinc-800/60 border border-zinc-700/50 rounded-lg p-6 space-y-6">
        <h2 className="text-lg font-medium">Your Activity</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 text-center">
          <div className="col-span-full sm:col-span-1">
            <p className="text-xl font-semibold">{user.activity.albumsSaved}</p>
            <p className="text-zinc-400 text-xs mt-1">Albums Saved</p>
          </div>
          <div>
            <p className="text-xl font-semibold">
              {user.activity.ratings.album.count}
            </p>
            <p className="text-zinc-400 text-xs mt-1">Albums Rated</p>
          </div>
          <div>
            <p className="text-xl font-semibold">
              {user.activity.ratings.tracks.count}
            </p>
            <p className="text-zinc-400 text-xs mt-1">Tracks Rated</p>
          </div>
          <div>
            <p className="text-xl font-semibold">
              {normalizeAvg(user.activity.ratings.album.average)}
            </p>
            <p className="text-zinc-400 text-xs mt-1">Avg. Album Rating</p>
          </div>
          <div>
            <p className="text-xl font-semibold">
              {normalizeAvg(user.activity.ratings.tracks.average)}
            </p>
            <p className="text-zinc-400 text-xs mt-1">Avg. Track Rating</p>
          </div>
        </div>
      </section>
      <section className="bg-zinc-900 border border-red-800 rounded-lg p-6 space-y-4">
        <h2 className="text-lg font-medium text-red-400">Danger Zone</h2>
        <p className="text-sm text-zinc-400">
          Deleting your account will permanently remove all your saved albums,
          ratings, and data.
        </p>
        <Button variant="danger" type="button" className="font-semibold">
          Delete Account
        </Button>
      </section>
    </div>
  );
};

export { Profile };
