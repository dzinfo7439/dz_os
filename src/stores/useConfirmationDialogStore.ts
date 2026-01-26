
import { create } from 'zustand';

interface ConfirmationDialogState {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  variant?: 'default' | 'destructive';
  onConfirm: (() => void) | null;
  show: (options: Omit<ConfirmationDialogState, 'isOpen' | 'show' | 'hide'>) => void;
  hide: () => void;
}

export const useConfirmationDialogStore = create<ConfirmationDialogState>((set) => ({
  isOpen: false,
  title: '',
  description: '',
  confirmText: 'Confirmar',
  variant: 'default',
  onConfirm: null,
  show: (options) => set({ ...options, isOpen: true }),
  hide: () => set({ isOpen: false, onConfirm: null }),
}));
