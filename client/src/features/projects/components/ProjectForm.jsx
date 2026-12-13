import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import DateInput from '../../../components/ui/DateInput';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import MoneyInput from '../../../components/ui/MoneyInput';
import Select from '../../../components/ui/Select';
import Textarea from '../../../components/ui/Textarea';
import { BRANCH_LABELS, PROJECT_TYPE_LABELS } from '../../../lib/constants';
import { createProject, updateProject } from '../api/projectApi';

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }));

const initialData = (project) => ({
  name: project?.name ?? '',
  branch: project?.branch ?? '',
  description: project?.description ?? '',
  clientName: project?.clientName ?? '',
  clientPhone: project?.clientPhone ?? '',
  clientEmail: project?.clientEmail ?? '',
  address: project?.address ?? '',
  projectType: project?.projectType ?? 'OTHER',
  budget: project?.budget ?? null,
  actualCost: project?.actualCost ?? null,
  notes: project?.notes ?? '',
  startDate: project?.startDate ?? null,
  endDate: project?.endDate ?? null,
});

const FORM_ID = 'project-form';

// Panel tạo/sửa dự án (DESIGN.md mục 6.5). Nội dung chỉ mount khi mở nên state tự reset mỗi lần mở.
export default function ProjectForm({ isOpen, onClose, project = null }) {
  const queryClient = useQueryClient();
  const isEdit = Boolean(project);
  const [dirty, setDirty] = useState(false);
  const close = () => {
    setDirty(false);
    onClose();
  };

  const mutation = useMutation({
    mutationFn: (payload) => (isEdit ? updateProject(project.id, payload) : createProject(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success(isEdit ? 'Đã lưu thông tin dự án' : 'Đã tạo dự án');
      close();
    },
  });

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title={project ? 'Sửa thông tin dự án' : 'Tạo dự án'}
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} loading={mutation.isPending}>
            {isEdit ? 'Lưu thay đổi' : 'Tạo dự án'}
          </Button>
        </>
      }
    >
      {isOpen && (
        <ProjectFormBody project={project} onSubmit={mutation.mutate} pending={mutation.isPending} onDirty={() => setDirty(true)} />
      )}
    </Drawer>
  );
}

function ProjectFormBody({ project, onSubmit, pending, onDirty }) {
  const isEdit = Boolean(project);
  const [form, setForm] = useState(() => initialData(project));
  const [errors, setErrors] = useState({});

  const update = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    onDirty();
  };
  const onText = (field) => (e) => update(field)(e.target.value);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Nhập tên dự án';
    if (!form.branch) nextErrors.branch = 'Chọn chi nhánh quản lý dự án';
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      nextErrors.endDate = 'Ngày kết thúc phải sau ngày bắt đầu';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    const payload = { ...form };
    Object.keys(payload).forEach((key) => {
      if (payload[key] === '' || payload[key] === null) payload[key] = undefined;
    });
    onSubmit(payload);
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <fieldset disabled={pending} className="flex flex-col gap-6">
        <section className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-text">Thông tin dự án</h3>
          <Input
            label="Tên dự án"
            required
            value={form.name}
            onChange={onText('name')}
            error={errors.name}
            placeholder="Ví dụ: Căn hộ 3PN Vinhomes Ocean Park – anh Tuấn…"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Chi nhánh quản lý"
              required
              placeholder="Chọn chi nhánh"
              options={toOptions(BRANCH_LABELS)}
              value={form.branch}
              onChange={onText('branch')}
              error={errors.branch}
            />
            <Select
              label="Loại dự án"
              options={toOptions(PROJECT_TYPE_LABELS)}
              value={form.projectType}
              onChange={onText('projectType')}
            />
          </div>
          <Input
            label="Địa chỉ thi công"
            value={form.address}
            onChange={onText('address')}
            placeholder="Ví dụ: 123 Xuân Thủy, P. Thảo Điền, TP. Thủ Đức…"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DateInput label="Ngày bắt đầu" value={form.startDate} onChange={update('startDate')} />
            <DateInput
              label="Ngày kết thúc dự kiến"
              value={form.endDate}
              onChange={update('endDate')}
              min={form.startDate ?? undefined}
              error={errors.endDate}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MoneyInput label="Ngân sách" value={form.budget} onChange={update('budget')} />
            {isEdit && <MoneyInput label="Chi phí thực tế" value={form.actualCost} onChange={update('actualCost')} />}
          </div>
          <Textarea
            label="Mô tả"
            value={form.description}
            onChange={onText('description')}
            placeholder="Ví dụ: Thi công trọn gói nội thất phòng khách, bếp và 3 phòng ngủ…"
          />
        </section>
  
        <section className="flex flex-col gap-4 border-t border-border pt-6">
          <h3 className="text-sm font-semibold text-text">Khách hàng</h3>
          <Input label="Tên khách hàng" value={form.clientName} onChange={onText('clientName')} placeholder="Ví dụ: Anh Nguyễn Hoàng Tuấn…" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Số điện thoại"
              type="tel"
              inputMode="tel"
              value={form.clientPhone}
              onChange={onText('clientPhone')}
              placeholder="Ví dụ: 0912 345 678…"
            />
            <Input
              label="Email"
              type="email"
              value={form.clientEmail}
              onChange={onText('clientEmail')}
              placeholder="Ví dụ: tuan.nguyen@gmail.com…"
            />
          </div>
        </section>
  
        <section className="border-t border-border pt-6">
          <Textarea
            label="Ghi chú nội bộ"
            hint="Khách hàng không xem được ghi chú này."
            value={form.notes}
            onChange={onText('notes')}
          />
        </section>
      </fieldset>
    </form>
  );
}
