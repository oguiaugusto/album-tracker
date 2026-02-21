import type { AxiosError } from 'axios';
import { Flip, toast, type UpdateOptions } from 'react-toastify';

type ToastRender = {
  loading: UpdateOptions['render'];
  success?: UpdateOptions['render'];
  error: UpdateOptions['render'];
};

const toastId = 'auth-toast';

async function authWithToast<T>(promise: Promise<T>, toastRender: ToastRender) {
  toast.dismiss(toastId);

  toast.loading(toastRender.loading, {
    position: 'top-center',
    transition: Flip,
    toastId,
  });

  try {
    const result = await promise;

    if (toastRender.success) {
      toast.update(toastId, {
        render: toastRender.success,
        type: 'success',
        autoClose: 3000,
        isLoading: false,
      });
    }

    return result;
  } catch (err: any) {
    const errorData = (
      err as AxiosError<{
        message: string | string[];
        fields: Record<string, string>;
      }>
    ).response?.data;

    toast.update(toastId, {
      type: 'error',
      render: errorData?.message || toastRender.error,
      autoClose: 5000,
      isLoading: false,
    });

    throw errorData;
  }
}

export { authWithToast };
