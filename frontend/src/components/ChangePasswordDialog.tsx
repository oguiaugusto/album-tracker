import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { X } from 'lucide-react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { AuthInput } from './AuthInput';
import { usePasswordInput } from '../hooks/usePasswordInput';
import { changePassword } from '../api/user';
import { handleToastError } from '../utils/handleToastError';

type Props = {
  cancelChangeName: VoidFunction;
}

const ChangePasswordDialog: React.FC<Props> = ({ cancelChangeName }) => {
  const [pending, setPending] = useState(false);
  const [show, setShow] = useState(false);

  const [fields, setFields] = useState({
    oldPassword: '',
    newPassword: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const inputBgAndBorder =
    'bg-zinc-950/40 border-zinc-800 focus:shadow-zinc-700/30 ';

  const { isPasswordValid, renderPasswordInput } = usePasswordInput({
    value: fields.newPassword,
    fieldError: fieldErrors.newPassword ?? '',
    label: 'New Password',
    name: 'newPassword',
    autoCompleteOff: true,
    bgAndBorder: inputBgAndBorder,
    pending,
    handleChange,
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    if (!isPasswordValid) {
      setFieldErrors({
        newPassword:
          'must have at least 8 characters, including letters and numbers',
      });
      return;
    }

    setPending(true);
    setFieldErrors({});

    const toastId = toast.loading('Updating password...');
    try {
      const res = await changePassword(fields);

      if (res.success) {
        toast.dismiss(toastId);

        setFields({ oldPassword: '', newPassword: '' });
        setShow(false);
      }
    } catch (err: any) {
      const errData = err?.response?.data;

      if (Object.values(errData?.fields || {}).length) {
        toast.dismiss(toastId);
        setFieldErrors(errData.fields);
        return;
      }

      handleToastError(err, 'Error updating password', toastId);
    } finally {
      setPending(false);
    }
  };

  const closeDialog = () => {
    if (pending) return;

    setFields({ oldPassword: '', newPassword: '' });
    setShow(false);
  };

  const openDialog = () => {
    cancelChangeName();
    setFields({ oldPassword: '', newPassword: '' });
    setShow(true);
  };

  const renderDialog = () => (
    <Dialog show={show} onHide={closeDialog}>
      <form
        className="w-full"
        onSubmit={handleSubmit}
        autoComplete="off"
        aria-autocomplete="none"
      >
        <Dialog.Header className="text-xl text-zinc-100 w-full flex justify-between items-center pb-2 border-b border-zinc-700/30">
          <p>Change your password</p>
          <button onClick={closeDialog}>
            <X size={18} className="text-zinc-100" />
          </button>
        </Dialog.Header>
        <Dialog.Body className="w-full my-4 space-y-4">
          <AuthInput
            label="Current Password"
            type="password"
            placeholder="••••••••"
            name="oldPassword"
            value={fields.oldPassword}
            onChange={handleChange}
            errorMessage={fieldErrors.oldPassword}
            disabled={pending}
            autoComplete="current-password"
            bgAndBorder={inputBgAndBorder}
            required
          />
          {renderPasswordInput()}
        </Dialog.Body>
        <Dialog.Footer className="w-full flex justify-end gap-2">
          <Button
            variant="secondary-light"
            className="rounded-lg bg-zinc-700 px-3 py-2 text-sm text-zinc-100 hover:bg-zinc-600/80"
            onClick={closeDialog}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="rounded-lg bg-yellow-600 px-3 py-2 text-sm text-zinc-100 hover:bg-yellow-600/90"
          >
            Save
          </Button>
        </Dialog.Footer>
      </form>
    </Dialog>
  );

  return (
    <>
      {show ? renderDialog() : null}
      <button
        onClick={openDialog}
        className="text-sm text-zinc-300 hover:text-zinc-100 underline underline-offset-4"
      >
        Change password
      </button>
    </>
  );
};

export { ChangePasswordDialog };
