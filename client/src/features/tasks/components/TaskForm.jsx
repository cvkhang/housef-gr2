import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Paperclip } from 'lucide-react';
import Button from '../../../components/ui/Button';
import DateInput from '../../../components/ui/DateInput';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Textarea from '../../../components/ui/Textarea';
import { PRIORITY_LABELS } from '../../../lib/constants';
import { fetchProjects } from '../../projects/api/projectApi';
import { taskApi } from '../api/taskApi';

const FORM_ID = 'task-form';
const PRIORITY_OPTIONS = Object.entries(PRIORITY_LABELS).map(([value, label]) => ({ value, label }));

// Panel tạo công việc. projectId: đã biết dự án (trang chi tiết dự án) thì ẩn ô chọn dự án.
export default function TaskForm({ isOpen, onClose, projectId: fixedProjectId }) {
  const queryClient = useQueryClient();
  const [dirty, setDirty] = useState(false);

  const close = () => {
    setDirty(false);
    onClose();
  };

  // Tạo công việc rồi tải tệp đính kèm (nếu có) trong cùng một lần bấm.
  const mutation = useMutation({
    mutationFn: async ({ projectId, payload, files }) => {
      const task = await taskApi.createTask(projectId, payload);
      // QĐ-15/19: tệp lúc tạo việc là tài liệu giao việc, không phải minh chứng.
      if (files.length > 0) await taskApi.uploadTaskAttachment(task.id, files);
      return task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Đã tạo công việc');
      close();
    },
  });

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title="Tạo công việc"
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Hủy
          </Button>
          <Button type="submit" form={FORM_ID} loading={mutation.isPending}>
            Tạo công việc
          </Button>
        </>
      }
    >
      {isOpen && (
        <TaskFormBody
          fixedProjectId={fixedProjectId}
          pending={mutation.isPending}
          onSubmit={mutation.mutate}
          onDirty={() => setDirty(true)}
        />
      )}
    </Drawer>
  );
}

function TaskFormBody({ fixedProjectId, pending, onSubmit, onDirty }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'MEDIUM', dueDate: null });
  const [projectId, setProjectId] = useState(fixedProjectId ?? '');
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});

  const projectsQuery = useQuery({
    queryKey: ['projects', { limit: 100 }],
    queryFn: () => fetchProjects({ limit: 100 }),
    enabled: !fixedProjectId,
  });
  const projects = projectsQuery.data?.projects ?? [];

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    onDirty();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Nhập tên công việc';
    if (!projectId) nextErrors.projectId = 'Chọn dự án cho công việc này';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    onSubmit({
      projectId,
      files,
      payload: { ...form, dueDate: form.dueDate || undefined, description: form.description || undefined },
    });
  };

  return (
    <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
      <fieldset disabled={pending} className="flex flex-col gap-4">
        <Input
          label="Tên công việc"
          required
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          error={errors.title}
          placeholder="Ví dụ: Lắp tủ bếp trên phòng bếp…"
        />
        {!fixedProjectId && (
          <Select
            label="Dự án"
            required
            placeholder={projectsQuery.isLoading ? 'Đang tải danh sách dự án…' : 'Chọn dự án'}
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setErrors((prev) => ({ ...prev, projectId: undefined }));
              onDirty();
            }}
            error={errors.projectId}
            options={projects.map((p) => ({ value: String(p.id), label: p.name }))}
          />
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Độ ưu tiên" options={PRIORITY_OPTIONS} value={form.priority} onChange={(e) => update('priority', e.target.value)} />
          <DateInput label="Hạn hoàn thành" value={form.dueDate} onChange={(v) => update('dueDate', v)} />
        </div>
        <Textarea
          label="Mô tả"
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="Ví dụ: Lắp theo bản vẽ phiên bản 3, kiểm tra cân bằng trước khi bắt vít…"
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="task-files" className="text-sm font-medium text-text">
            Tệp đính kèm
          </label>
          <input
            id="task-files"
            type="file"
            multiple
            onChange={(e) => {
              setFiles(Array.from(e.target.files ?? []));
              onDirty();
            }}
            className="text-sm text-text-secondary file:mr-3 file:h-9 file:cursor-pointer file:rounded-md file:border file:border-border-strong file:bg-surface file:px-3 file:text-sm file:font-medium file:text-text hover:file:bg-subtle"
          />
          {files.length > 0 && (
            <ul className="mt-1 flex flex-col gap-1">
              {files.map((file) => (
                <li key={file.name} className="flex items-center gap-2 text-sm text-text-secondary">
                  <Paperclip size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span className="flex-1 truncate">{file.name}</span>
                  <span className="tabular-nums">{(file.size / 1024 / 1024).toFixed(1).replace('.', ',')} MB</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </fieldset>
    </form>
  );
}
