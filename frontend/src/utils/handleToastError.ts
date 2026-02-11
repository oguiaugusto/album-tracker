import type { AxiosError } from 'axios';
import { toast } from 'react-toastify';

function handleToastError(err: AxiosError, preMessage: string) {
  const errObj: { message?: string } = err?.response?.data ?? err;
  let message = 'Unknown error';

  if ('message' in errObj && errObj?.message) {
    message = errObj.message;
  }

  toast.error(`${preMessage}: ${message}`);
}

export { handleToastError };
