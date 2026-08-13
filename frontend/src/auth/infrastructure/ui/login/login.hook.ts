import { useState } from 'react';

interface LoginFormState {
  email: string;
  otpSent: boolean;
}

const initialState: LoginFormState = {
  email: '',
  otpSent: false,
};

export function useLoginForm() {
  const [state, setState] = useState<LoginFormState>(initialState);

  const setEmail = (email: string) => {
    setState((s) => ({ ...s, email }));
  };

  const markOTPSent = () => {
    setState((s) => ({ ...s, otpSent: true }));
  };

  return {
    email: state.email,
    otpSent: state.otpSent,
    setEmail,
    markOTPSent,
  };
}
