import type React from 'react';
import { toast } from 'react-toastify';
import { Button } from '../components/Button';
import { useCallback, useEffect, useState } from 'react';
import { changeName, deleteAccount, getProfile } from '../api/user';
import type { UserPublic } from '../types/user';
import { useAuth } from '../context/AuthContext/AuthContext';
import { Loader } from '../components/Loader';
import { ChangePasswordDialog } from '../components/ChangePasswordDialog';
import { usePageTitle } from '../hooks/usePageTitle';
import { DeleteAccountDialog } from '../components/DeleteAccountDialog';

const DEFAULT_USER: UserPublic = {
  id: '',
  email: '',
  name: '',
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

  const [pending, setPending] = useState(false);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserPublic>(DEFAULT_USER);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  usePageTitle(user.name ? `${user.name}'s Profile` : null);

  const fetchData = useCallback(async () => {
    try {
      const data = await getProfile();

      if (!data) {
        await logout();
        return;
      }

      setUser(data);
      setNameDraft(data.name);
    } finally {
      setLoading(false);
    }
  }, [logout]);

  const handleEditName = () => {
    setNameDraft(user.name);
    setEditingName(true);
  };

  const handleNameChangeSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    if (nameDraft.trim() === user.name) {
      setEditingName(false);
      return;
    }

    setPending(true);

    const toastId = toast.loading('Updating name...');
    try {
      const data = await changeName(nameDraft.trim(), toastId);

      if (data) {
        setUser((p) => ({ ...p, name: data.name }));

        toast.dismiss(toastId);
        setEditingName(false);
      }
    } finally {
      setPending(false);
    }
  };

  const handleNameChangeCancel = () => {
    setEditingName(false);
    setNameDraft(user.name);
  };

  const handleDeleteAccountSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    setPending(true);

    const toastId = toast.loading('Deleting account...');
    try {
      const data = await deleteAccount(toastId);

      if (data?.success) {
        toast.dismiss(toastId);
        await logout();

        return;
      }
    } finally {
      setPending(false);
    }
  };

  const closeDeleteDialog = () => {
    setShowDeleteDialog(false);
  };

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
    <>
      <DeleteAccountDialog
        show={showDeleteDialog}
        closeDialog={closeDeleteDialog}
        email={user.email}
        pending={pending}
        handleSubmit={handleDeleteAccountSubmit}
      />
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
              {!editingName ? (
                <div className="space-x-1">
                  <span className="text-zinc-100">{user.name}</span>
                  <button
                    className="text-xs text-zinc-400 hover:text-zinc-300"
                    onClick={handleEditName}
                  >
                    [Edit]
                  </button>
                </div>
              ) : (
                <form
                  className="w-fit flex items-center"
                  onSubmit={handleNameChangeSubmit}
                >
                  <input
                    type="text"
                    className="px-3 py-1 m-0 text-zinc-100 border rounded-lg border-zinc-800 bg-zinc-950/40 focus:shadow-xs focus:shadow-zinc-700/30 outline-none mr-2"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    maxLength={100}
                    required
                  />
                  <button
                    type="submit"
                    className="bg-zinc-300 hover:bg-zinc-300/85 disabled:hover:bg-zinc-300 disabled:opacity-70 text-zinc-800 font-semibold rounded-lg px-3 py-1 transition text-sm mr-1"
                    disabled={pending}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="bg-zinc-600 hover:bg-zinc-600/80 disabled:hover:bg-zinc-600 disabled:opacity-70 text-zinc-300 font-semibold rounded-lg px-3 py-1 transition text-sm"
                    onClick={handleNameChangeCancel}
                    disabled={pending}
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
            <div>
              <p className="text-zinc-400">Email</p>
              <p className="text-zinc-100">{user.email}</p>
            </div>
          </div>
          <div className="pt-4 border-t border-zinc-700">
            <ChangePasswordDialog cancelChangeName={handleNameChangeCancel} />
          </div>
        </section>
        <section className="bg-zinc-800/60 border border-zinc-700/50 rounded-lg p-6 space-y-6">
          <h2 className="text-lg font-medium">Your Activity</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 text-center">
            <div className="col-span-full sm:col-span-1">
              <p className="text-xl font-semibold">
                {user.activity.albumsSaved}
              </p>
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
          <Button
            variant="danger"
            type="button"
            className="font-bold"
            onClick={() => setShowDeleteDialog(true)}
            disabled={pending}
          >
            Delete Account
          </Button>
        </section>
      </div>
    </>
  );
};

export { Profile };
