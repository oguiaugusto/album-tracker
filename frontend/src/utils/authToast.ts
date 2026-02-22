import {
  Flip,
  toast,
  type Id,
  type ToastContent,
  type ToastOptions,
} from 'react-toastify';

const AUTH_TOAST_OPTIONS: ToastOptions = {
  closeOnClick: true,
  isLoading: false,
  autoClose: 4000,
  position: 'top-center',
  transition: Flip,
};

function loadingAuthToast(content: ToastContent) {
  return toast.loading(content, {
    position: 'top-center',
    transition: Flip,
  });
}

function handleAuthErrorToast(
  err: any,
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>,
  toastId: Id,
  defaultContent?: ToastContent,
) {
  const errData = err?.response?.data;

  if (Object.values(errData?.fields || {}).length) {
    toast.dismiss(toastId);
    setFieldErrors(errData.fields);
    return;
  }

  toast.update(toastId, {
    type: 'error',
    render: errData?.message || defaultContent,
    ...AUTH_TOAST_OPTIONS,
  });
}

export { loadingAuthToast, handleAuthErrorToast, AUTH_TOAST_OPTIONS };
