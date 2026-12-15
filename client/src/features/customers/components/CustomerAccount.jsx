import { useState } from 'react';
import { Copy, KeyRound, Lock, LockOpen, UserRoundPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import Input from '../../../components/ui/Input';
import StatusBadge from '../../../components/ui/StatusBadge';
import {
  useCreateCustomerAccount,
  useCustomer,
  useResetCustomerPassword,
  useSetCustomerAccountStatus,
} from '../hooks/useCustomers';

function accountStatus(account) {
  if (account.status === 'LOCKED') return { tone: 'danger', label: 'Đã khoá' };
  if (account.mustChangePassword) return { tone: 'warning', label: 'Chưa đổi mật khẩu tạm' };
  return { tone: 'success', label: 'Đang dùng' };
}

// Tài khoản để khách đăng nhập cổng khách hàng (mỗi khách một tài khoản).
export default function CustomerAccount({ customer }) {
  const { data, isLoading } = useCustomer(customer.id);
  // Mật khẩu tạm server chỉ trả một lần, ngay sau khi tạo hoặc cấp lại.
  const [issued, setIssued] = useState(null);
  const account = data?.account;

  return (
    <section className="mt-6 border-t border-border pt-6">
      <h3 className="mb-1 text-sm font-semibold text-text">Tài khoản cổng khách hàng</h3>
      <p className="mb-3 text-sm text-text-secondary">
        Khách đăng nhập để xem tiến độ, ảnh công trình, duyệt phát sinh và bản thiết kế của mình.
      </p>
      {isLoading ? (
        <p className="text-sm text-text-secondary">Đang tải…</p>
      ) : account ? (
        <AccountInfo customerId={customer.id} account={account} onIssued={setIssued} />
      ) : (
        <CreateAccountForm customerId={customer.id} defaultEmail={customer.email ?? ''} onIssued={setIssued} />
      )}
      {issued && <IssuedPassword email={issued.account.email} password={issued.tempPassword} />}
    </section>
  );
}

function CreateAccountForm({ customerId, defaultEmail, onIssued }) {
  const [email, setEmail] = useState(defaultEmail);
  const [error, setError] = useState();
  const createAccount = useCreateCustomerAccount(customerId);

  const submit = () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Nhập email khách dùng để đăng nhập');
      return;
    }
    createAccount.mutate(email.trim(), {
      onSuccess: (result) => {
        onIssued(result);
        toast.success('Đã tạo tài khoản cho khách');
      },
    });
  };

  // Không dùng <form> vì phần này nằm trong drawer đã có form thông tin khách.
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Input
        label="Email đăng nhập"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError(undefined);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        }}
        error={error}
        placeholder="Ví dụ: tuan.nguyen@gmail.com…"
        autoComplete="off"
        className="flex-1"
      />
      <Button variant="secondary" icon={UserRoundPlus} loading={createAccount.isPending} onClick={submit}>
        Tạo tài khoản
      </Button>
    </div>
  );
}

function AccountInfo({ customerId, account, onIssued }) {
  const [confirm, setConfirm] = useState(null);
  const resetPassword = useResetCustomerPassword(customerId);
  const setStatus = useSetCustomerAccountStatus(customerId);
  const status = accountStatus(account);
  const locked = account.status === 'LOCKED';

  const runConfirm = () => {
    if (confirm === 'reset') {
      resetPassword.mutate(undefined, {
        onSuccess: (result) => {
          onIssued(result);
          setConfirm(null);
        },
      });
    } else {
      setStatus.mutate(locked ? 'ACTIVE' : 'LOCKED', {
        onSuccess: () => {
          toast.success(locked ? 'Đã mở khoá tài khoản' : 'Đã khoá tài khoản');
          setConfirm(null);
        },
      });
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-text">{account.email}</p>
          <StatusBadge tone={status.tone} className="mt-1">{status.label}</StatusBadge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon={KeyRound} onClick={() => setConfirm('reset')} disabled={locked}>
            Cấp lại mật khẩu tạm
          </Button>
          <Button variant="ghost" size="sm" icon={locked ? LockOpen : Lock} onClick={() => setConfirm('status')}>
            {locked ? 'Mở khoá' : 'Khoá'}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        onConfirm={runConfirm}
        loading={resetPassword.isPending || setStatus.isPending}
        tone={confirm === 'status' && !locked ? 'danger' : 'primary'}
        title={
          confirm === 'reset'
            ? 'Cấp lại mật khẩu tạm?'
            : locked
              ? 'Mở khoá tài khoản khách?'
              : 'Khoá tài khoản khách?'
        }
        description={
          confirm === 'reset'
            ? 'Mật khẩu hiện tại của khách sẽ hết dùng được. Khách phải đổi mật khẩu tạm ở lần đăng nhập tới.'
            : locked
              ? 'Khách đăng nhập lại được bằng mật khẩu đang có.'
              : 'Khách không đăng nhập được nữa. Phiên đang mở của khách vẫn dùng được tới khi hết hạn (tối đa 1 ngày).'
        }
        confirmLabel={confirm === 'reset' ? 'Cấp lại' : locked ? 'Mở khoá' : 'Khoá tài khoản'}
      />
    </>
  );
}

function IssuedPassword({ email, password }) {
  const copy = async () => {
    const text = `Đăng nhập cổng khách hàng HouseF\nĐịa chỉ: ${window.location.origin}/login\nEmail: ${email}\nMật khẩu tạm: ${password}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Đã sao chép, gửi cho khách qua Zalo hoặc tin nhắn');
    } catch {
      toast.error('Trình duyệt không cho sao chép, hãy chép tay mật khẩu');
    }
  };

  return (
    <div role="status" className="mt-3 rounded-md border border-warning bg-warning-soft p-3">
      <p className="text-sm text-text">
        Mật khẩu tạm: <span className="font-mono text-base font-semibold tabular-nums">{password}</span>
      </p>
      <p className="mt-1 text-sm text-text-secondary">
        Chỉ hiện một lần. Gửi cho khách ngay; khách sẽ phải đổi mật khẩu ở lần đăng nhập đầu.
      </p>
      <Button variant="secondary" size="sm" icon={Copy} onClick={copy} className="mt-2">
        Sao chép thông tin đăng nhập
      </Button>
    </div>
  );
}
