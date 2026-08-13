import { Link } from 'react-router-dom';
import { useVerifyOTPForm } from './verify-otp.hook';
import { useAuthMutations } from '../../store/Auth.mutations';
import { Routes } from '../../../../shared/infrastructure/ui/routes';
import styles from './verify-otp.module.css';

interface Props {
  email: string;
  onSuccess: () => void;
}

export function VerifyOTP(props: Props) {
  const form = useVerifyOTPForm();
  const mutations = useAuthMutations();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutations.verifyOTP.mutate(
      { email: props.email, code: form.code },
      {
        onSuccess: () => {
          form.markSuccess();
          props.onSuccess();
        },
      }
    );
  };

  const isPending = mutations.verifyOTP.isPending;
  const error = mutations.verifyOTP.error;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Verify OTP</h1>
      <p className={styles.subtitle}>Enter the code sent to {props.email}</p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="000000"
          value={form.code}
          onChange={(e) => form.setCode(e.target.value)}
          className={styles.input}
          disabled={isPending}
          maxLength={6}
          required
        />
        <button type="submit" className={styles.button} disabled={isPending}>
          {isPending ? 'Verifying...' : 'Verify'}
        </button>
        {error && <p className={styles.error}>{error.message}</p>}
      </form>
      <Link to={Routes.Login} className={styles.link}>
        Back to Login
      </Link>
    </div>
  );
}
