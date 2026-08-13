import { useState } from 'react';

interface ProfileFormState {
  editing: boolean;
  editName: string;
}

const initialState: ProfileFormState = {
  editing: false,
  editName: '',
};

export function useProfileForm() {
  const [state, setState] = useState<ProfileFormState>(initialState);

  const startEditing = (currentName: string) => {
    setState({ editing: true, editName: currentName });
  };

  const cancelEditing = (currentName: string) => {
    setState({ editing: false, editName: currentName });
  };

  const setEditName = (name: string) => {
    setState((s) => ({ ...s, editName: name }));
  };

  const stopEditing = () => {
    setState((s) => ({ ...s, editing: false }));
  };

  return {
    editing: state.editing,
    editName: state.editName,
    startEditing,
    cancelEditing,
    setEditName,
    stopEditing,
  };
}
