import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { CircleCheck } from 'lucide-react';
import { AuthCard } from '../components/AuthCard';
import { Button } from '../components/Button';
import { usePasswordInput } from '../hooks/usePasswordInput';
import { useAuth } from '../context/AuthContext/AuthContext';
import { handleAuthErrorToast, loadingAuthToast } from '../utils/authToast';
import { usePageTitle } from '../hooks/usePageTitle';

const ResetPassword: React.FC = () => {
  usePageTitle('Reset your password');
  const navigate = useNavigate();

  const { token } = useParams();
  useEffect(() => {
    if (!token) navigate('/forgot-password');
  }, [token, navigate]);

  const { resetPassword } = useAuth();

  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const { isPasswordValid, renderPasswordInput } = usePasswordInput({
    pending,
    fieldError: fieldErrors.password,
    label: 'New Password',
    value: password,
    handleChange: (e) => setPassword(e.target.value),
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    if (!isPasswordValid) {
      setFieldErrors({
        password:
          'must have at least 8 characters, including letters and numbers',
      });
      return;
    }

    setPending(true);
    setFieldErrors({});

    const toastId = loadingAuthToast('Resetting password...');
    try {
      const res = await resetPassword({ password, token: token ?? '' });

      toast.dismiss(toastId);
      setSuccess(res.data.success);
    } catch (err: any) {
      handleAuthErrorToast(
        err,
        setFieldErrors,
        toastId,
        'Password reset failed',
      );
    } finally {
      setPending(false);
    }
  };

  if (success) {
    return (
      <AuthCard title="Password updated!">
        <CircleCheck
          size={100}
          strokeWidth={0.8}
          className="text-zinc-200 mt-[-10px]"
        />
        <div className="flex flex-col items-center">
          <p className="text-md text-zinc-100 font-semibold mb-1">
            Your password has been successfully updated
          </p>
          <Link
            to="/login"
            className="text-sm text-zinc-400 underline-offset-4 hover:underline"
          >
            Sign in to your account
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset your password">
      <form className="space-y-4 w-full" onSubmit={handleSubmit}>
        {renderPasswordInput()}
        <Button
          type="submit"
          className="w-full mt-4 font-extrabold py-3"
          variant="primary"
          disabled={pending}
        >
          Reset password
        </Button>
      </form>
    </AuthCard>
  );
};

export { ResetPassword };
