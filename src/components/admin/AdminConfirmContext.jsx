import { createContext, useCallback, useContext, useState } from 'react';
import { ConfirmDialog } from '../ui/ConfirmDialog';

const AdminConfirmContext = createContext(null);

export function AdminConfirmProvider({ children }) {
  const [pending, setPending] = useState(null);
  const [loading, setLoading] = useState(false);

  const confirmDelete = useCallback(({
    title = 'Confirm Delete',
    message = 'Are you sure you want to delete this item?',
    confirmLabel = 'Delete',
    onConfirm,
  }) => {
    setPending({ title, message, confirmLabel, onConfirm });
  }, []);

  const handleClose = () => {
    if (!loading) setPending(null);
  };

  const handleConfirm = async () => {
    const action = pending?.onConfirm;
    if (!action || loading) return;
    setLoading(true);
    try {
      await action();
      setPending(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminConfirmContext.Provider value={confirmDelete}>
      {children}
      <ConfirmDialog
        isOpen={Boolean(pending)}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title={pending?.title || 'Confirm Delete'}
        message={pending?.message || 'Are you sure you want to delete this item?'}
        confirmLabel={pending?.confirmLabel || 'Delete'}
        loading={loading}
      />
    </AdminConfirmContext.Provider>
  );
}

export function useAdminConfirm() {
  return useContext(AdminConfirmContext);
}
