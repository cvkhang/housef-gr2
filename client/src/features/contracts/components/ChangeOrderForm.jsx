import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import MoneyInput from '../../../components/ui/MoneyInput';
import Select from '../../../components/ui/Select';
import Textarea from '../../../components/ui/Textarea';
import { formatMoney } from '../../../lib/format';
import { useSaveChangeOrder } from '../hooks/useChangeOrders';

const FORM_ID = 'change-order-form';
const NEW_ITEM = '';

let nextKey = 0;
const newLine = (values = {}) => ({
  key: (nextKey += 1),
  boqItemId: NEW_ITEM,
  groupName: '',
  name: '',
  unit: '',
  quantity: '',
  unitPrice: null,
  ...values,
});

const fromOrder = (order) =>
  order.items.map((i) =>
    newLine({
      boqItemId: i.boqItemId ? String(i.boqItemId) : NEW_ITEM,
      groupName: i.groupName ?? '',
      name: i.name,
      unit: i.unit,
      quantity: String(Number(i.quantity)).replace('.', ','),
      unitPrice: Number(i.unitPrice),
    }),
  );

// Khối lượng nhập kiểu "12,5" hoặc "-2,5" (âm là cắt giảm); gửi lên server dạng "12.5".
const normalizeQuantity = (text) => text.trim().replace(',', '.');
const QUANTITY_PATTERN = /^-?\d+([.,]\d{1,2})?$/;

// Panel lập/sửa phiếu phát sinh nháp. Rộng 640 px vì có bảng dòng (DESIGN.md mục 6.5).
export default function ChangeOrderForm({ isOpen, onClose, contractId, boqItems, order = null }) {
  const [dirty, setDirty] = useState(false);
  const save = useSaveChangeOrder(contractId);

  const close = () => {
    setDirty(false);
    onClose();
  };

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      size="lg"
      title={order ? `Sửa phiếu ${order.code}` : 'Lập phiếu phát sinh'}
      description="Phiếu nháp chưa ảnh hưởng hợp đồng. Khi khách duyệt, giá trị hợp đồng mới cộng thêm tổng phiếu."
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} loading={save.isPending}>
            Lưu phiếu nháp
          </Button>
        </>
      }
    >
      {isOpen && (
        <ChangeOrderFormBody
          order={order}
          boqItems={boqItems}
          pending={save.isPending}
          onDirty={() => setDirty(true)}
          onSubmit={(data) => save.mutate({ id: order?.id, data }, { onSuccess: close })}
        />
      )}
    </Drawer>
  );
}

function ChangeOrderFormBody({ order, boqItems, pending, onDirty, onSubmit }) {
  const [title, setTitle] = useState(order?.title ?? '');
  const [reason, setReason] = useState(order?.reason ?? '');
  const [lines, setLines] = useState(() => (order ? fromOrder(order) : [newLine()]));
  const [errors, setErrors] = useState({});

  const boqOptions = [
    { value: NEW_ITEM, label: 'Hạng mục mới' },
    ...boqItems.map((i) => ({ value: String(i.id), label: `${i.groupName ? `${i.groupName} · ` : ''}${i.name}` })),
  ];

  const changeLine = (key, values) => {
    setLines((prev) => prev.map((line) => (line.key === key ? { ...line, ...values } : line)));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    onDirty();
  };

  // Chọn hạng mục có sẵn thì điền sẵn tên, đơn vị, đơn giá theo dự toán; người lập chỉ nhập khối lượng thay đổi.
  const pickBoqItem = (key, value) => {
    const item = boqItems.find((i) => String(i.id) === value);
    changeLine(
      key,
      item
        ? { boqItemId: value, groupName: item.groupName ?? '', name: item.name, unit: item.unit, unitPrice: Number(item.unitPrice) }
        : { boqItemId: NEW_ITEM },
    );
  };

  const removeLine = (key) => {
    setLines((prev) => prev.filter((line) => line.key !== key));
    onDirty();
  };

  // Tạm tính để người lập đối chiếu; tổng chính thức do CSDL tính khi lưu.
  const preview = lines.reduce((sum, line) => {
    const quantity = Number(normalizeQuantity(line.quantity));
    return Number.isFinite(quantity) && line.unitPrice !== null ? sum + Math.round(quantity * line.unitPrice) : sum;
  }, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = 'Nhập tiêu đề phiếu, ví dụ Đổi mặt đá bếp sang thạch anh trắng';
    if (lines.length === 0) nextErrors.lines = 'Phiếu cần ít nhất một dòng phát sinh';
    for (const line of lines) {
      const lineErrors = {};
      if (!line.name.trim()) lineErrors.name = 'Nhập tên hạng mục';
      if (!line.unit.trim()) lineErrors.unit = 'Nhập đơn vị';
      if (!QUANTITY_PATTERN.test(line.quantity.trim()) || Number(normalizeQuantity(line.quantity)) === 0) {
        lineErrors.quantity = 'Số khác 0, âm là cắt giảm';
      }
      if (line.unitPrice === null) lineErrors.unitPrice = 'Nhập đơn giá';
      if (Object.keys(lineErrors).length > 0) nextErrors[line.key] = lineErrors;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    onSubmit({
      title: title.trim(),
      reason: reason.trim() || null,
      items: lines.map((line) => ({
        boqItemId: line.boqItemId ? Number(line.boqItemId) : null,
        groupName: line.groupName.trim() || null,
        name: line.name.trim(),
        unit: line.unit.trim(),
        quantity: normalizeQuantity(line.quantity),
        unitPrice: line.unitPrice,
      })),
    });
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <fieldset disabled={pending} className="flex flex-col gap-6">
        <section className="flex flex-col gap-4">
          <Input
            label="Tiêu đề"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setErrors((prev) => ({ ...prev, title: undefined }));
              onDirty();
            }}
            error={errors.title}
            placeholder="Ví dụ: Thêm tủ giày sảnh, giảm trần thạch cao phòng khách…"
            autoComplete="off"
          />
          <Textarea
            label="Lý do phát sinh"
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              onDirty();
            }}
            placeholder="Ví dụ: Khách đổi thiết kế sảnh vào sau buổi duyệt bản vẽ ngày 10/12…"
          />
        </section>

        <section className="flex flex-col gap-3 border-t border-border pt-6">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold text-text">Dòng phát sinh</h3>
            <p className="text-sm text-text-secondary">
              Tạm tính <span className="font-semibold text-text tabular-nums">{formatMoney(preview)}</span>
            </p>
          </div>
          {errors.lines && <p className="text-xs text-danger">{errors.lines}</p>}

          {lines.map((line, index) => {
            const lineErrors = errors[line.key] ?? {};
            return (
              <div key={line.key} className="flex flex-col gap-3 rounded-md border border-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-text">Dòng {index + 1}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={X}
                    aria-label={`Bỏ dòng ${index + 1}`}
                    title="Bỏ dòng"
                    onClick={() => removeLine(line.key)}
                  />
                </div>
                <Select
                  label="Thay đổi hạng mục"
                  hint="Chọn hạng mục trong dự toán nếu chỉ tăng/giảm khối lượng của nó."
                  options={boqOptions}
                  value={line.boqItemId}
                  onChange={(e) => pickBoqItem(line.key, e.target.value)}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Nhóm"
                    value={line.groupName}
                    onChange={(e) => changeLine(line.key, { groupName: e.target.value })}
                    placeholder="Ví dụ: Sảnh…"
                    autoComplete="off"
                  />
                  <Input
                    label="Tên hạng mục"
                    required
                    value={line.name}
                    onChange={(e) => changeLine(line.key, { name: e.target.value })}
                    error={lineErrors.name}
                    placeholder="Ví dụ: Tủ giày âm tường…"
                    autoComplete="off"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-[6rem_8rem_1fr]">
                  <Input
                    label="ĐVT"
                    required
                    value={line.unit}
                    onChange={(e) => changeLine(line.key, { unit: e.target.value })}
                    error={lineErrors.unit}
                    placeholder="m²…"
                    autoComplete="off"
                  />
                  <Input
                    label="Khối lượng"
                    required
                    inputMode="decimal"
                    value={line.quantity}
                    onChange={(e) => changeLine(line.key, { quantity: e.target.value })}
                    error={lineErrors.quantity}
                    inputClassName="text-right tabular-nums"
                    placeholder="-2,5…"
                    autoComplete="off"
                  />
                  <MoneyInput
                    label="Đơn giá"
                    required
                    className="col-span-2 sm:col-span-1"
                    value={line.unitPrice}
                    onChange={(value) => changeLine(line.key, { unitPrice: value })}
                    error={lineErrors.unitPrice}
                  />
                </div>
              </div>
            );
          })}

          <Button variant="secondary" icon={Plus} className="self-start" onClick={() => setLines((prev) => [...prev, newLine()])}>
            Thêm dòng
          </Button>
        </section>
      </fieldset>
    </form>
  );
}
