import { toast } from 'sonner';
import { getApiErrorMessage } from '@/services/api/api-error';

export const appToast = {
  success(message: string) {
    toast.success(message);
  },

  error(error: unknown) {
    toast.error(getApiErrorMessage(error));
  },

  info(message: string) {
    toast.info(message);
  },

  warning(message: string) {
    toast.warning(message);
  },

  dismiss() {
    toast.dismiss();
  },
};
