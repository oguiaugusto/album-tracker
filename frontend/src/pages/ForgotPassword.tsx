import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { Mail } from 'lucide-react';
import { AuthCard } from '../components/AuthCard';
import { AuthInput } from '../components/AuthInput';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext/AuthContext';
import { handleAuthErrorToast, loadingAuthToast } from '../utils/authToast';
import { usePageTitle } from '../hooks/usePageTitle';

const ForgotPassword: React.FC = () => {
  usePageTitle('Forgot your password?');
  const { forgotPassword } = useAuth();

  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  const [email, setEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    setPending(true);
    setFieldErrors({});

    const toastId = loadingAuthToast('Sending email...');
    try {
      const res = await forgotPassword(email);

      toast.dismiss(toastId);
      setSent(res.data.sent);
    } catch (err: any) {
      handleAuthErrorToast(
        err,
        setFieldErrors,
        toastId,
        'Password recovery failed',
      );
    } finally {
      setPending(false);
    }
  };

  if (sent) {
    return (
      <AuthCard title="Recovery email sent!">
        <Mail
          size={100}
          strokeWidth={0.8}
          className="text-zinc-200 mt-[-10px]"
        />
        <div>
          <p className="text-md text-zinc-100 font-semibold text-center mb-1">
            Check your inbox
          </p>
          <p className="text-sm text-zinc-400 text-center">
            If an account is registered with the informed email, you'll recieve
            a password reset link shortly
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Forgot your password?">
      <form className="space-y-4 w-full" onSubmit={handleSubmit}>
        <AuthInput
          type="email"
          label="Email"
          placeholder="Enter your email address"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          errorMessage={fieldErrors.email}
          disabled={pending}
          required
        />
        <Button
          type="submit"
          className="w-full mt-4 font-extrabold py-3"
          variant="primary"
          disabled={pending}
        >
          Send password recovery email
        </Button>
      </form>
    </AuthCard>
  );
};

export { ForgotPassword };
