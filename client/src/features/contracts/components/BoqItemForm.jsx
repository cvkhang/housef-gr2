import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import MoneyInput from '../../../components/ui/MoneyInput';
import Textarea from '../../../components/ui/Textarea';
import { formatMoney } from '../../../lib/format';
import { useSaveBoqItem } from '../hooks/useContract';

const FORM_ID = 'boq-item-form';
const GROUP_LIST_ID = 'boq-group-names';

// Khối lượng nhập kiểu Việt Nam "12,5" hoặc "12.5"; gửi lên server dạng "12.5".
const normalizeQuantity = (text) => text.trim().replace(',', '.');

const initialData = (item) => ({
  groupName: item?.groupName ?? '',
  name: item?.name ?? '',
  unit: item?.unit ?? '',
  quantity: item ? String(Number(item.quantity)).replace('.', ',') : '',
  unitPrice: item ? Number(item.unitPrice) : null,
  notes: item?.notes ?? '',
});

export default function BoqItemForm({ isOpen, onClose, onDelete, projectId, contractId, item = null, groupNames = [] }) {
  const [dirty, setDirty] = useState(false);
  const save = useSaveBoqItem(projectId);

  const close = () => {
    setDirty(false);
    onClose();
  };

  const submit = (data) => save.mutate({ contractId, itemId: item?.id, data }, { onSuccess: close });

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title={item ? 'Sửa hạng mục' : 'Thêm hạng mục dự toán'}
      dirty={dirty}
      footer={
        <>
          {item && (
            <Button variant="ghost" icon={Trash2} className="mr-auto" onClick={() => onDelete(item)}>
              Xoá
            </Button>
          )}
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} loading={save.isPending}>
            {item ? 'Lưu hạng mục' : 'Thêm hạng mục'}
          </Button>
        </>
      }
    >
      {isOpen && (
        <BoqItemFormBody item={item} groupNames={groupNames} onSubmit={submit} pending={save.isPending} onDirty={() => setDirty(true)} />
      )}
    </Drawer>
  );
}

function BoqItemFormBody({ item, groupNames, onSubmit, pending, onDirty }) {
  const [form, setForm] = useState(() => initialData(item));
  const [errors, setErrors] = useState({});

  const update = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    onDirty();
  };
  const onText = (field) => (e) => update(field)(e.target.value);

  const quantity = Number(normalizeQuantity(form.quantity));
  // Chỉ để người nhập đối chiếu; thành tiền chính thức do CSDL tính khi lưu.
  const preview = quantity > 0 && form.unitPrice !== null ? Math.round(quantity * form.unitPrice) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nhập tên hạng mục, ví dụ Tủ bếp trên acrylic';
    if (!form.unit.trim()) nextErrors.unit = 'Nhập đơn vị tính, ví dụ m², md, bộ';
    if (!/^\d+([.,]\d{1,2})?$/.test(form.quantity.trim()) || !(quantity > 0)) {
      nextErrors.quantity = 'Khối lượng lớn hơn 0, tối đa 2 chữ số sau dấu phẩy';
    }
    if (form.unitPrice === null) nextErrors.unitPrice = 'Nhập đơn giá';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    onSubmit({
      groupName: form.groupName.trim() || null,
      name: form.name.trim(),
      unit: form.unit.trim(),
      quantity: normalizeQuantity(form.quantity),
      unitPrice: form.unitPrice,
      notes: form.notes.trim() || null,
    });
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <fieldset disabled={pending} className="flex flex-col gap-4">
        <Input
          label="Nhóm"
          hint="Dùng để gom hạng mục khi trình bày, ví dụ theo phòng."
          value={form.groupName}
          onChange={onText('groupName')}
          list={GROUP_LIST_ID}
          placeholder="Ví dụ: Phòng khách…"
          autoComplete="off"
        />
        <datalist id={GROUP_LIST_ID}>
          {groupNames.map((g) => (
            <option key={g} value={g} />
          ))}
        </datalist>
        <Input
          label="Tên hạng mục"
          required
          value={form.name}
          onChange={onText('name')}
          error={errors.name}
          placeholder="Ví dụ: Tủ bếp trên acrylic, cánh kính…"
          autoComplete="off"
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Đơn vị tính"
            required
            value={form.unit}
            onChange={onText('unit')}
            error={errors.unit}
            placeholder="Ví dụ: m²…"
            autoComplete="off"
          />
          <Input
            label="Khối lượng"
            required
            inputMode="decimal"
            value={form.quantity}
            onChange={onText('quantity')}
            error={errors.quantity}
            inputClassName="text-right tabular-nums"
            placeholder="Ví dụ: 12,5…"
            autoComplete="off"
          />
        </div>
        <MoneyInput label="Đơn giá" required value={form.unitPrice} onChange={update('unitPrice')} error={errors.unitPrice} />
        <div className="flex items-baseline justify-between rounded-md bg-subtle px-3 py-2 text-sm">
          <span className="text-text-secondary">Thành tiền</span>
          <span className="font-semibold text-text tabular-nums">{preview === null ? '—' : formatMoney(preview)}</span>
        </div>
        <Textarea label="Ghi chú" value={form.notes} onChange={onText('notes')} placeholder="Ví dụ: Gỗ MDF chống ẩm An Cường, phủ acrylic bóng…" />
      </fieldset>
    </form>
  );
}
