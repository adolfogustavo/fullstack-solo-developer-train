import { Link } from 'react-router-dom';
import { useLoginForm } from './login.hook';
import { useAuthMutations } from '../../store/Auth.mutations';
import { Routes } from '../../../../shared/infrastructure/ui/routes';
import styles from './login.module.css';

interface Props {
  onOTPSent: (email: string) => void;
}

export function Login(props: Props) {
  const form = useLoginForm();
  const mutations = useAuthMutations();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutations.requestOTP.mutate(form.email, {
      onSuccess: () => {
        form.markOTPSent();
        props.onOTPSent(form.email);
      },
    });
  };

  const isPending = mutations.requestOTP.isPending;
  const error = mutations.requestOTP.error;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Login</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => form.setEmail(e.target.value)}
          className={styles.input}
          disabled={isPending}
          required
        />
        <button type="submit" className={styles.button} disabled={isPending}>
          {isPending ? 'Sending...' : 'Send OTP'}
        </button>
        {error && <p className={styles.error}>{error.message}</p>}
        {form.otpSent && <p className={styles.success}>OTP sent! Check your email.</p>}
      </form>
      <Link to={Routes.Home} className={styles.link}>
        Back to Home
      </Link>
    </div>
  );
}
