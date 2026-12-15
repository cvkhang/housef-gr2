import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import Field from '../../../components/ui/Field';
import Input from '../../../components/ui/Input';
import Textarea from '../../../components/ui/Textarea';
import { useCreateDesign, useUploadDesignVersion } from '../hooks/useDesigns';

const FORM_ID = 'design-form';
const MAX_SIZE = 10 * 1024 * 1024;

// Thêm bản vẽ mới (kèm v1) hoặc tải phiên bản mới cho bản vẽ có sẵn (design khác null).
// Tải lên là gửi khách duyệt luôn.
export default function DesignForm({ isOpen, onClose, projectId, design = null }) {
  const [dirty, setDirty] = useState(false);
  const createDesign = useCreateDesign(projectId);
  const uploadVersion = useUploadDesignVersion();
  const pending = createDesign.isPending || uploadVersion.isPending;

  const close = () => {
    setDirty(false);
    onClose();
  };

  const submit = (payload) => {
    if (design) {
      uploadVersion.mutate({ designId: design.id, ...payload }, {
        onSuccess: () => {
          toast.success('Đã tải phiên bản mới, gửi link cho khách để duyệt');
          close();
        },
      });
    } else {
      createDesign.mutate(payload, {
        onSuccess: () => {
          toast.success('Đã thêm bản vẽ, gửi link cho khách để duyệt');
          close();
        },
      });
    }
  };

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title={design ? `Tải phiên bản mới: ${design.title}` : 'Thêm bản vẽ'}
      description="Tải lên là khách thấy ngay trên cổng khách hàng và duyệt được."
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} loading={pending}>
            {design ? 'Tải lên và gửi khách' : 'Thêm bản vẽ và gửi khách'}
          </Button>
        </>
      }
    >
      {isOpen && <DesignFormBody isVersion={Boolean(design)} onSubmit={submit} pending={pending} onDirty={() => setDirty(true)} />}
    </Drawer>
  );
}

function DesignFormBody({ isVersion, onSubmit, pending, onDirty }) {
  const [form, setForm] = useState({ title: '', description: '', note: '', file: null });
  const [errors, setErrors] = useState({});

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    onDirty();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!isVersion && !form.title.trim()) next.title = 'Nhập tên bản vẽ';
    if (!form.file) next.file = 'Chọn tệp bản vẽ';
    else if (form.file.size > MAX_SIZE) next.file = 'Tệp tối đa 10 MB';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSubmit({
      title: isVersion ? undefined : form.title.trim(),
      description: isVersion ? undefined : form.description.trim(),
      note: form.note.trim(),
      file: form.file,
    });
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <fieldset disabled={pending} className="flex flex-col gap-4">
        {!isVersion && (
          <>
            <Input
              label="Tên bản vẽ"
              required
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              error={errors.title}
              placeholder="Ví dụ: Mặt bằng bố trí nội thất tầng 1…"
            />
            <Textarea label="Mô tả" value={form.description} onChange={(e) => update('description', e.target.value)} />
          </>
        )}
        <Field label="Tệp bản vẽ" required error={errors.file} hint="JPG, PNG, WEBP hoặc PDF, tối đa 10 MB.">
          {({ id, describedBy }) => (
            <input
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              aria-describedby={describedBy}
              onChange={(e) => update('file', e.target.files?.[0] ?? null)}
              className="text-sm text-text-secondary file:mr-3 file:h-9 file:cursor-pointer file:rounded-md file:border file:border-border-strong file:bg-surface file:px-3 file:text-sm file:font-medium file:text-text hover:file:bg-subtle"
            />
          )}
        </Field>
        <Textarea
          label={isVersion ? 'Phiên bản này sửa gì' : 'Ghi chú cho khách'}
          value={form.note}
          onChange={(e) => update('note', e.target.value)}
          placeholder={isVersion ? 'Ví dụ: Dời tủ bếp sang tường trái theo ý anh Tuấn…' : 'Ví dụ: Phương án 1, tông gỗ sáng…'}
        />
      </fieldset>
    </form>
  );
}
