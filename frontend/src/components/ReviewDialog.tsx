import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from './Button';

type Props = {
  value: string;
  onSave: (x: string) => void;
};

const ReviewDialog: React.FC<Props> = ({ value, onSave }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const hasReview = value.trim().length > 0;

  const closeDialog = useCallback(() => setIsOpen(false), []);

  const openDialog = useCallback(() => {
    setDraft(value);
    setEditing(!hasReview);
    setIsOpen(true);
  }, [value, hasReview]);

  useEffect(() => {
    if (!isOpen) return;

    const escListener = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDialog();
    };

    document.body.classList.add('overflow-hidden');
    document.addEventListener('keydown', escListener);

    return () => {
      document.body.classList.remove('overflow-hidden');
      document.removeEventListener('keydown', escListener);
    };
  }, [closeDialog, isOpen]);

  const renderDialog = () =>
    createPortal(
      <div
        className="fixed inset-0 bg-zinc-900/80 z-50 flex items-center justify-center"
        onClick={closeDialog}
      >
        <div
          className="bg-zinc-800 rounded-xl mb-20 px-6 py-5 w-[90%] md:w-170 flex flex-col items-center"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-xl text-zinc-100 w-full flex justify-between items-center pb-2 border-b border-zinc-700/30">
            <p>Review</p>
            <button onClick={closeDialog}>
              <X size={18} className="text-zinc-100" />
            </button>
          </div>
          {editing ? (
            <textarea
              className="text-md text-zinc-100 w-full h-35 px-3 py-2 my-4 border border-zinc-700/30 rounded-md outline-none resize-none"
              placeholder="Write your review"
              onChange={(e) => setDraft(e.target.value)}
              value={draft}
              autoFocus
            />
          ) : (
            <p className="text-md text-zinc-200 w-full my-4 whitespace-pre-wrap">
              {hasReview ? value : 'No review yet.'}
            </p>
          )}
          <div className="w-full flex justify-end gap-2">
            <Button
              variant="secondary-light"
              className="rounded-lg bg-zinc-700 px-3 py-2 text-sm text-zinc-100 hover:bg-zinc-600/80"
              onClick={() => {
                setDraft(value);
                setEditing(false);
                closeDialog();
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="rounded-lg bg-yellow-600 px-3 py-2 text-sm text-zinc-100 hover:bg-yellow-600/90"
              onClick={() => {
                if (editing) {
                  onSave(draft);
                  setEditing(false);
                  closeDialog();
                } else {
                  setDraft(value);
                  setEditing(true);
                }
              }}
            >
              {editing ? 'Save' : 'Edit'}
            </Button>
          </div>
        </div>
      </div>,
      document.body,
    );

  return (
    <>
      {isOpen ? renderDialog() : null}
      <Button
        variant="secondary"
        className="rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-100 hover:bg-zinc-700/90"
        onClick={openDialog}
      >
        Review
      </Button>
    </>
  );
};

export { ReviewDialog };
