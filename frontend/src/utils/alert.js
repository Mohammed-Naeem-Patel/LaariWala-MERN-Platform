import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export const showToast = {
  success: (message) => {
    MySwal.fire({
      icon: 'success',
      title: message,
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });
  },
  error: (message) => {
    MySwal.fire({
      icon: 'error',
      title: 'Oops...',
      text: message,
      confirmButtonColor: '#ff4757',
    });
  },
  confirm: async (title, text, confirmButtonText = 'Yes, do it!') => {
    const result = await MySwal.fire({
      title: title || 'Are you sure?',
      text: text || "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff4757',
      cancelButtonColor: '#6c757d',
      confirmButtonText: confirmButtonText,
    });
    return result.isConfirmed;
  },
};