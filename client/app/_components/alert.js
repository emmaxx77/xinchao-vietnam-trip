import Swal from 'sweetalert2'

export const Alert = {
  // 成功訊息: 圖示是勾勾
  success: (text) =>
    Swal.fire({
      icon: 'success',
      iconColor: 'var(--primary-500)',
      text,
      showConfirmButton: false,
      timer: 1600,
      color: 'var(--primary-500)',
      background: 'var(--info-50)',
      width: '400px',
    }),
  error: (text) =>
    Swal.fire({
      icon: 'error',
      iconColor: 'var(--success-500)',
      text,
      showConfirmButton: false,
      timer: 1600,
      color: 'var(--success-500)',
      background: 'var(--info-50)',
      width: '400px',
    }),
  info: (text) =>
    Swal.fire({
      icon: 'info',
      iconColor: 'var(--warning-400)',
      text,
      showConfirmButton: false,
      timer: 1600,
      color: 'var(--warning-600)',
      background: 'var(--info-50)',
      width: '400px',
    }),
  confirm: (text, onConfirm) =>
    Swal.fire({
      text,
      icon: 'warning',
      iconColor: 'var(--warning-500)',
      showCancelButton: true,
      color: 'var(--warning-500)',
      background: 'var(--info-50)',
      width: '400px',
      confirmButtonText: '確定',
      cancelButtonText: '取消',
      confirmButtonColor: 'var(--warning-600)',
      cancelButtonColor: '#acacacff',
    }).then((res) => {
      if (res.isConfirmed && onConfirm) onConfirm()
    }),
}
