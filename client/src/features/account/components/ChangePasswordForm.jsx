import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { useChangePassword } from '../hooks/useChangePassword';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

function validate(form) {
  const errors = {};
  if (!form.currentPassword) errors.currentPassword = 'Nhập mật khẩu hiện tại';
  if (form.newPassword.length < 8) errors.newPassword = 'Mật khẩu mới tối thiểu 8 ký tự';
  else if (form.newPassword === form.currentPassword) errors.newPassword = 'Mật khẩu mới phải khác mật khẩu hiện tại';
  if (form.confirmPassword !== form.newPassword) errors.confirmPassword = 'Hai lần nhập không khớp';
  return errors;
}

// Dùng ở trang Tài khoản (nhân viên) và màn hình bắt buộc đổi mật khẩu tạm của khách.
export default function ChangePasswordForm({ currentLabel = 'Mật khẩu hiện tại', submitLabel = 'Đổi mật khẩu', onDone }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const changePassword = useChangePassword();

  const onText = (field) => (e) => {
    const { value } = e.target;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    changePassword.mutate(
      { currentPassword: form.currentPassword, newPassword: form.newPassword },
      {
        onSuccess: () => {
          setForm(EMPTY);
          toast.success('Đã đổi mật khẩu');
          onDone?.();
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <fieldset disabled={changePassword.isPending} className="flex flex-col gap-4">
        <Input
          label={currentLabel}
          type="password"
          required
          value={form.currentPassword}
          onChange={onText('currentPassword')}
          error={errors.currentPassword}
          autoComplete="current-password"
        />
        <Input
          label="Mật khẩu mới"
          type="password"
          required
          hint="Tối thiểu 8 ký tự."
          value={form.newPassword}
          onChange={onText('newPassword')}
          error={errors.newPassword}
          autoComplete="new-password"
        />
        <Input
          label="Nhập lại mật khẩu mới"
          type="password"
          required
          value={form.confirmPassword}
          onChange={onText('confirmPassword')}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />
        <div>
          <Button type="submit" loading={changePassword.isPending} className="w-full md:w-auto">
            {submitLabel}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
