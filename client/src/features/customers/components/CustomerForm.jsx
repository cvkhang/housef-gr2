import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import StatusBadge from '../../../components/ui/StatusBadge';
import Textarea from '../../../components/ui/Textarea';
import CustomerAccount from './CustomerAccount';
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_TONES } from '../../../lib/constants';
import { useCreateCustomer, useCustomer, useUpdateCustomer } from '../hooks/useCustomers';
import { initialCustomerData, toCustomerPayload, validateCustomer } from '../utils/customer-form';

const FORM_ID = 'customer-form';

export default function CustomerForm({ isOpen, onClose, onDelete, customer = null }) {
  const isEdit = Boolean(customer);
  const [dirty, setDirty] = useState(false);
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const pending = createCustomer.isPending || updateCustomer.isPending;

  const close = () => {
    setDirty(false);
    onClose();
  };

  const submit = (payload) => {
    if (isEdit) {
      updateCustomer.mutate({ id: customer.id, data: payload }, { onSuccess: close });
    } else {
      createCustomer.mutate(payload, {
        onSuccess: () => {
          toast.success('Đã thêm khách hàng');
          close();
        },
      });
    }
  };

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title={isEdit ? 'Thông tin khách hàng' : 'Thêm khách hàng'}
      dirty={dirty}
      footer={
        <>
          {isEdit && (
            <Button variant="ghost" icon={Trash2} className="mr-auto" onClick={() => onDelete(customer)}>
              Xoá
            </Button>
          )}
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} loading={pending}>
            {isEdit ? 'Lưu thay đổi' : 'Thêm khách hàng'}
          </Button>
        </>
      }
    >
      {isOpen && (
        <>
          <CustomerFormBody customer={customer} onSubmit={submit} pending={pending} onDirty={() => setDirty(true)} />
          {isEdit && <CustomerAccount customer={customer} />}
          {isEdit && <CustomerProjects customerId={customer.id} />}
        </>
      )}
    </Drawer>
  );
}

function CustomerFormBody({ customer, onSubmit, pending, onDirty }) {
  const [form, setForm] = useState(() => initialCustomerData(customer));
  const [errors, setErrors] = useState({});

  const onText = (field) => (e) => {
    const { value } = e.target;
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    onDirty();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validateCustomer(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    onSubmit(toCustomerPayload(form));
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <fieldset disabled={pending} className="flex flex-col gap-4">
        <Input
          label="Tên khách hàng"
          required
          value={form.name}
          onChange={onText('name')}
          error={errors.name}
          placeholder="Ví dụ: Anh Nguyễn Văn Tuấn…"
          autoComplete="off"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Số điện thoại"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={onText('phone')}
            error={errors.phone}
            placeholder="Ví dụ: 0912 345 678…"
            autoComplete="off"
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={onText('email')}
            error={errors.email}
            placeholder="Ví dụ: tuan.nguyen@gmail.com…"
            autoComplete="off"
          />
        </div>
        <Input label="Địa chỉ liên hệ" value={form.address} onChange={onText('address')} placeholder="Ví dụ: Số 12 ngõ 45 Trần Duy Hưng, Cầu Giấy, Hà Nội…" />
        <Input
          label="Số CCCD hoặc mã số thuế"
          hint="In trên hợp đồng và phiếu phát sinh. Chỉ quản lý xem được."
          value={form.idNumber}
          onChange={onText('idNumber')}
          inputMode="numeric"
          autoComplete="off"
        />
        <Textarea label="Ghi chú nội bộ" value={form.notes} onChange={onText('notes')} />
      </fieldset>
    </form>
  );
}

function CustomerProjects({ customerId }) {
  const { data, isLoading } = useCustomer(customerId);
  const projects = data?.projects ?? [];

  return (
    <section className="mt-6 border-t border-border pt-6">
      <h3 className="mb-3 text-sm font-semibold text-text">Dự án của khách</h3>
      {isLoading ? (
        <p className="text-sm text-text-secondary">Đang tải…</p>
      ) : projects.length === 0 ? (
        <p className="text-sm text-text-secondary">Khách này chưa có dự án nào.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {projects.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2">
              <Link to={`/projects/${p.id}`} className="truncate text-sm font-medium text-text hover:underline">
                {p.name}
              </Link>
              <StatusBadge tone={PROJECT_STATUS_TONES[p.status]}>{PROJECT_STATUS_LABELS[p.status]}</StatusBadge>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
