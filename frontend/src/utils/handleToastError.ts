import type { AxiosError } from 'axios';
import { toast, type Id } from 'react-toastify';

function handleToastError(err: AxiosError, preMessage: string, toastId?: Id) {
  const errObj: { message?: string } = err?.response?.data ?? err;
  let message = 'Unknown error';

  if ('message' in errObj && errObj?.message) {
    message = errObj.message;
  }

  if (toastId) {
    toast.update(toastId, {
      type: 'error',
      render: `${preMessage}: ${message}`,
      isLoading: false,
      autoClose: 3000,
      closeOnClick: true,
    });
  } else {
    toast.error(`${preMessage}: ${message}`);
  }
}

export { handleToastError };
