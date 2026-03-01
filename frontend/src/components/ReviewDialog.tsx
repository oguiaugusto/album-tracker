import React, { useCallback, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';
import { Dialog } from './Dialog';

type Props = {
  value: string;
  onSave: (x: string) => void;
};

const ReviewDialog: React.FC<Props> = ({ value, onSave }) => {
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const hasReview = value.trim().length > 0;

  const closeDialog = useCallback(() => setShow(false), []);

  const openDialog = useCallback(() => {
    setDraft(value);
    setEditing(!hasReview);
    setShow(true);
  }, [value, hasReview]);

  const renderDialog = () => (
    <Dialog show={show} onHide={closeDialog}>
      <Dialog.Header className="text-xl text-zinc-100 w-full flex justify-between items-center pb-2 border-b border-zinc-700/30">
        <p>Review</p>
        <button onClick={closeDialog}>
          <X size={18} className="text-zinc-100" />
        </button>
      </Dialog.Header>
      <Dialog.Body className="w-full my-4">
        {editing ? (
          <textarea
            className="text-md text-zinc-100 w-full h-35 px-3 py-2 border border-zinc-700/30 rounded-md outline-none resize-none"
            placeholder="Write your review"
            onChange={(e) => setDraft(e.target.value)}
            value={draft}
            autoFocus
          />
        ) : (
          <p className="text-md text-zinc-200 w-full whitespace-pre-wrap">
            {hasReview ? value : 'No review yet.'}
          </p>
        )}
      </Dialog.Body>
      <Dialog.Footer className="w-full flex justify-end gap-2">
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
      </Dialog.Footer>
    </Dialog>
  );

  return (
    <>
      {show ? renderDialog() : null}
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
