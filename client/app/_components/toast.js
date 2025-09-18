// utils/toast.js
import toast from 'react-hot-toast'

export const Toast = {
  success: (msg) =>
    toast.success(msg, {
      style: {
        border: '1px solid var(--primary-300)',
        padding: '16px',
        color: 'var(--primary-500)',
        background: '#fff9f6ff',
      },
      iconTheme: {
        primary: 'var(--primary-500)',
        secondary: 'var(--info-50)',
      },
      duration: 1500,
    }),
  error: (msg) =>
    toast.error(msg, {
      style: {
        border: '1px solid var(--success-300)',
        padding: '16px',
        color: 'var(--success-500)',
      },
      iconTheme: {
        primary: 'var(--success-500)',
        secondary: 'var(--info-50)',
      },
      duration: 1500,
    }),
  loading: (msg) =>
    toast.loading('處理中...', {
      style: {
        border: '1px solid var(--success-300)',
        padding: '16px',
        color: '#555',
      },
      iconTheme: {
        primary: 'var(--primary-500)',
        secondary: '#FFFAEE',
      },
      duration: 1500,
    }),
}
