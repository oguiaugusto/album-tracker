import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { AuthInput } from './AuthInput';

type Props = {
  show: boolean;
  closeDialog: VoidFunction;
  email: string;
  pending: boolean;
  handleSubmit: (e: React.SubmitEvent) => Promise<void>;
};

const DeleteAccountDialog: React.FC<Props> = ({
  show,
  closeDialog,
  email,
  pending,
  handleSubmit,
}) => {
  const [confirmation, setConfirmation] = useState('');

  useEffect(() => {
    setConfirmation('');
  }, [show]);

  if (!show) return null;

  return (
    <Dialog show={show} onHide={closeDialog}>
      <form className="w-full" onSubmit={handleSubmit}>
        <Dialog.Header className="text-xl text-zinc-100 w-full flex justify-between items-center pb-2 border-b border-zinc-700/30">
          <p>Delete your account</p>
          <button onClick={closeDialog}>
            <X size={18} className="text-zinc-100" />
          </button>
        </Dialog.Header>
        <Dialog.Body className="w-full my-4 space-y-2">
          <AuthInput
            label={`To confirm, type "${email}" below`}
            type="text"
            name="confirmation"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            disabled={pending}
            bgAndBorder="bg-zinc-950/40 border-zinc-800 focus:shadow-zinc-700/30"
            required
            autoCompleteOff
          />
          <p className="text-red-500 text-sm text-center">
            This will permanently delete your account and all saved albums. It cannot be undone.
          </p>
        </Dialog.Body>
        <Dialog.Footer className="w-full flex justify-end gap-2">
          <Button
            variant="secondary-light"
            className="rounded-lg px-3 py-2 text-sm text-zinc-100 font-bold"
            onClick={closeDialog}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            className="rounded-lg py-2 text-sm text-zinc-100 font-bold"
            disabled={confirmation !== email}
          >
            Delete Account
          </Button>
        </Dialog.Footer>
      </form>
    </Dialog>
  );
};

export { DeleteAccountDialog };
