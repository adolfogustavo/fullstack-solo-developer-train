import { useState } from 'react';

interface VerifyOTPFormState {
  code: string;
  success: boolean;
}

const initialState: VerifyOTPFormState = {
  code: '',
  success: false,
};

export function useVerifyOTPForm() {
  const [state, setState] = useState<VerifyOTPFormState>(initialState);

  const setCode = (code: string) => {
    setState((s) => ({ ...s, code }));
  };

  const markSuccess = () => {
    setState((s) => ({ ...s, success: true }));
  };

  return {
    code: state.code,
    success: state.success,
    setCode,
    markSuccess,
  };
}
