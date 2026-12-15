import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Ban, Camera, Check, Download, Eye, EyeOff, Paperclip, Pencil, Play, RotateCcw, Send, Trash2, Upload } from 'lucide-react';
import ApprovalTimeline from '../../../components/ui/ApprovalTimeline';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import DateInput from '../../../components/ui/DateInput';
import Drawer from '../../../components/ui/Drawer';
import EmptyState from '../../../components/ui/EmptyState';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import Textarea from '../../../components/ui/Textarea';
import { PRIORITY_LABELS, PROJECT_ROLE_LABELS, TASK_STATUS_LABELS, TASK_STATUS_TONES } from '../../../lib/constants';
import { formatDateTimeVN, formatDateVN, timeAgo } from '../../../lib/format';
import useAuthStore from '../../../stores/useAuthStore';
import { fetchProjectById } from '../../projects/api/projectApi';
import EvidenceUploadDrawer from '../components/evidence-upload-drawer';
import TaskReviewDrawer from '../components/task-review-drawer';
import {
  useCreateComment,
  useDeleteTask,
  useTaskComments,
  useTaskDetails,
  useUpdateTask,
  useUpdateTaskStatus,
  useSetEvidenceVisibility,
  useUploadTaskAttachment,
} from '../hooks/useTasks';

const PRIORITY_OPTIONS = Object.entries(PRIORITY_LABELS).map(([value, label]) => ({ value, label }));

// Câu "ai phải làm gì tiếp" theo trạng thái (DESIGN.md mục 1).
const NEXT_STEP = {
  TODO: 'Người làm bấm "Bắt đầu thực hiện" khi nhận việc.',
  IN_PROGRESS: 'Người làm gửi ảnh minh chứng khi xong để quản lý duyệt.',
  PENDING_REVIEW: 'Quản lý xem minh chứng rồi duyệt hoặc yêu cầu làm lại.',
  DONE: 'Công việc đã được duyệt, điểm đã tính vào KPI của người làm.',
  CANCELLED: 'Công việc đã hủy.',
};

const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : null);

// Các lần duyệt minh chứng, đưa vào ApprovalTimeline.
const reviewTimeline = (task) =>
  (task.reviews ?? []).map((r) => ({
    id: r.id,
    actor: r.reviewer?.fullName ?? 'Quản lý',
    action: r.verdict === 'APPROVED' ? 'đã duyệt hoàn thành' : 'yêu cầu làm lại',
    tone: r.verdict === 'APPROVED' ? 'success' : 'danger',
    at: r.createdAt,
    note: r.comment,
  }));

/**
 * Chi tiết công việc trong panel trượt. Mở từ bảng công việc (URL /tasks/:id, giữ trang phía sau),
 * hoặc mở thẳng link: khi đó trang phía sau là bảng công việc.
 */
export default function TaskDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { taskId } = useParams();
  const user = useAuthStore((state) => state.user);

  const { data: task, isLoading, isError } = useTaskDetails(taskId);
  const isWarranty = Boolean(task?.warrantyRequestId);
  const isManager = isWarranty ? task.warranty?.canManage : ['ADMIN', 'MANAGER', 'BOD'].includes(user?.role);
  const canWork = !isWarranty || task.assigneeId === user?.id;
  const canEdit = isManager && (!isWarranty || !['DONE', 'CANCELLED'].includes(task.status));
  const [isEditing, setIsEditing] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [isEvidenceOpen, setIsEvidenceOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { mutate: updateStatus, isPending: isStarting } = useUpdateTaskStatus();
  const { mutate: deleteTask, isPending: isDeleting } = useDeleteTask();

  const close = () => (location.state?.backgroundLocation ? navigate(-1) : navigate('/tasks'));

  const startTask = () =>
    updateStatus({ taskId, status: 'IN_PROGRESS' }, { onSuccess: () => toast.success('Đã chuyển sang đang thi công') });

  // Một nút chính ở chân panel, theo bước tiếp theo của công việc.
  const primaryAction = (() => {
    if (!task || isEditing) return null;
    if (task.status === 'TODO' && canWork)
      return <Button icon={Play} loading={isStarting} onClick={startTask}>Bắt đầu thực hiện</Button>;
    if (task.status === 'IN_PROGRESS' && canWork)
      return <Button icon={Camera} onClick={() => setIsEvidenceOpen(true)}>Gửi minh chứng</Button>;
    if (task.status === 'PENDING_REVIEW' && isManager)
      return (
        <>
          <Button variant="secondary" icon={RotateCcw} onClick={() => setReviewTarget('IN_PROGRESS')}>Yêu cầu làm lại</Button>
          <Button icon={Check} onClick={() => setReviewTarget('DONE')}>Duyệt hoàn thành</Button>
        </>
      );
    return null;
  })();

  const footer = !task || isEditing || (!canEdit && !primaryAction) ? null : (
    <>
      {canEdit && (
        <div className="flex gap-2 sm:mr-auto">
          <Button variant="secondary" icon={Pencil} onClick={() => setIsEditing(true)}>Sửa</Button>
          {isWarranty ? (
            <Button variant="secondary" icon={Ban} onClick={() => setIsDeleteOpen(true)}>Hủy công việc</Button>
          ) : (
            <Button variant="ghost" icon={Trash2} aria-label="Xóa công việc" title="Xóa công việc" onClick={() => setIsDeleteOpen(true)} />
          )}
        </div>
      )}
      {primaryAction}
    </>
  );

  return (
    <>
      <Drawer
        open
        onClose={close}
        size="lg"
        title={task?.title ?? 'Công việc'}
        status={task && <StatusBadge tone={TASK_STATUS_TONES[task.status]}>{TASK_STATUS_LABELS[task.status]}</StatusBadge>}
        footer={footer}
      >
        {isLoading ? (
          <SkeletonText lines={8} />
        ) : isError || !task ? (
          <EmptyState title="Không tìm thấy công việc" description="Công việc có thể đã bị xóa, hoặc bạn không thuộc dự án này." />
        ) : isEditing ? (
          <TaskEditForm task={task} onDone={() => setIsEditing(false)} />
        ) : (
          <TaskView task={task} />
        )}
      </Drawer>

      {task && (
        <>
          <TaskReviewDrawer isOpen={Boolean(reviewTarget)} task={task} targetStatus={reviewTarget} onClose={() => setReviewTarget(null)} />
          <EvidenceUploadDrawer isOpen={isEvidenceOpen} taskId={taskId} onClose={() => setIsEvidenceOpen(false)} />
          <ConfirmDialog
            open={isDeleteOpen}
            onClose={() => setIsDeleteOpen(false)}
            onConfirm={() => {
              if (isWarranty) {
                updateStatus({ taskId, status: 'CANCELLED' }, { onSuccess: () => setIsDeleteOpen(false) });
              } else {
                deleteTask(taskId, { onSuccess: close });
              }
            }}
            loading={isDeleting || (isWarranty && isStarting)}
            tone="danger"
            title={isWarranty ? 'Hủy công việc bảo hành?' : `Xóa công việc "${task.title}"?`}
            description={isWarranty ? 'Yêu cầu quay về chờ tiếp nhận để có thể giao lại.' :
              'Minh chứng, tệp đính kèm và thảo luận của công việc này cũng bị xóa. Không thể hoàn tác.'}
            confirmLabel={isWarranty ? 'Hủy công việc bảo hành' : 'Xóa công việc'}
          />
        </>
      )}
    </>
  );
}

function InfoItem({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-text-secondary">{label}</dt>
      <dd className="mt-1 text-sm text-text">{children}</dd>
    </div>
  );
}

function TaskView({ task }) {
  return (
    <div className="flex flex-col gap-8">
      <p className="rounded-md bg-subtle px-3 py-2 text-sm text-text">
        <span className="font-medium">Bước tiếp theo: </span>
        {NEXT_STEP[task.status]}
      </p>

      <dl className="grid grid-cols-2 gap-4">
        <InfoItem label="Người làm">
          {task.assignee ? (
            <span className="flex items-center gap-2">
              <Avatar name={task.assignee.fullName} src={task.assignee.avatarUrl} size="sm" />
              {task.assignee.fullName}
            </span>
          ) : (
            <span className="text-text-secondary">Chưa giao</span>
          )}
        </InfoItem>
        <InfoItem label="Hạn hoàn thành">
          <span className="tabular-nums">{formatDateVN(task.dueDate) || 'Không đặt hạn'}</span>
        </InfoItem>
        <InfoItem label="Độ ưu tiên">{PRIORITY_LABELS[task.priority] ?? '—'}</InfoItem>
        <InfoItem label="Dự án">
          {task.project ? (
            <Link to={`/projects/${task.project.id ?? task.projectId}`} className="text-brand-text hover:underline">
              {task.project.name}
            </Link>
          ) : (
            '—'
          )}
        </InfoItem>
      </dl>

      <section>
        <h3 className="mb-2 text-sm font-semibold text-text">Mô tả</h3>
        <p className="text-sm whitespace-pre-wrap text-text">{task.description || <span className="text-text-secondary">Chưa có mô tả.</span>}</p>
      </section>

      {task.warranty?.fileUrl && (
        <section>
          <h3 className="mb-2 text-sm font-semibold text-text">Ảnh sự cố khách gửi</h3>
          <a href={task.warranty.fileUrl} target="_blank" rel="noreferrer">
            <img src={task.warranty.fileUrl} alt="Ảnh sự cố khách gửi" className="max-h-48 max-w-full rounded-md object-contain" />
          </a>
          {task.warranty.canManage && <Link to={'/projects/' + task.projectId + '?view=warranty&warranty=' + task.warranty.id}
            className="inline-flex min-h-11 items-center text-sm text-brand-text hover:underline">Mở yêu cầu bảo hành</Link>}
        </section>
      )}
      <Attachments task={task} />
      <Evidences task={task} />
      <ApprovalTimeline items={reviewTimeline(task)} title="Lịch sử duyệt" />
      <Comments taskId={task.id} />
    </div>
  );
}

function Attachments({ task }) {
  const { mutate: upload, isPending } = useUploadTaskAttachment();
  const attachments = task.attachments ?? [];

  const onFiles = (e) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    upload({ taskId: task.id, files }, { onSuccess: () => toast.success('Đã tải lên tệp đính kèm') });
  };

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-text">
          Tệp đính kèm <span className="font-normal text-text-secondary tabular-nums">({attachments.length})</span>
        </h3>
        <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-medium text-text-secondary hover:bg-subtle hover:text-text focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand md:h-8">
          <Upload size={16} strokeWidth={1.75} aria-hidden="true" />
          {isPending ? 'Đang tải lên…' : 'Tải tệp lên'}
          <input type="file" multiple onChange={onFiles} disabled={isPending} className="sr-only" />
        </label>
      </div>
      {attachments.length === 0 ? (
        <p className="text-sm text-text-secondary">Chưa có tệp nào. Bản vẽ, báo giá… tải lên ở đây.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {attachments.map((att) => (
            <li key={att.id}>
              <a href={att.fileUrl} target="_blank" rel="noreferrer" className="flex h-11 items-center gap-3 text-sm text-text hover:bg-subtle">
                <Paperclip size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-secondary" />
                <span className="flex-1 truncate">{att.fileName}</span>
                <Download size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-text-secondary" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// QĐ-18: ảnh jpg/png của vòng nộp được duyệt tự hiện trên cổng khách hàng.
const CUSTOMER_PHOTO_TYPES = ['image/jpeg', 'image/png'];
const shownToCustomer = (task, ev) =>
  !task.warrantyRequestId &&
  task.status === 'DONE' &&
  CUSTOMER_PHOTO_TYPES.includes(ev.fileType) &&
  ev.submissionRound === (task.rejectionCount ?? 0) + 1;

function Evidences({ task }) {
  // Server kiểm thêm người bấm phải là Trưởng/Phó của dự án.
  const role = useAuthStore((state) => state.user?.role);
  const canHide = role === 'ADMIN' || role === 'MANAGER';
  const evidences = [...(task.evidences ?? [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const setVisibility = useSetEvidenceVisibility(String(task.id));
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold text-text">
        Ảnh minh chứng <span className="font-normal text-text-secondary tabular-nums">({evidences.length})</span>
      </h3>
      {evidences.length === 0 ? (
        <p className="text-sm text-text-secondary">Chưa có ảnh nào được gửi.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {evidences.map((ev) => (
            <li key={ev.id} className="min-w-0">
              <a href={ev.fileUrl} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-md border border-border">
                <img src={ev.fileUrl} alt={`Minh chứng gửi lúc ${formatDateTimeVN(ev.createdAt)}`} className="aspect-square w-full bg-subtle object-cover" />
              </a>
              <p className="mt-1 text-xs text-text-secondary tabular-nums">{formatDateTimeVN(ev.createdAt)}</p>
              {shownToCustomer(task, ev) && (
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  <StatusBadge tone={ev.hiddenFromCustomer ? 'neutral' : 'info'}>
                    {ev.hiddenFromCustomer ? 'Đã ẩn với khách' : 'Khách xem được'}
                  </StatusBadge>
                  {canHide && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={ev.hiddenFromCustomer ? Eye : EyeOff}
                      loading={setVisibility.isPending && setVisibility.variables?.evidenceId === ev.id}
                      onClick={() => setVisibility.mutate({ evidenceId: ev.id, hidden: !ev.hiddenFromCustomer })}
                    >
                      {ev.hiddenFromCustomer ? 'Hiện cho khách' : 'Ẩn khỏi khách'}
                    </Button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Comments({ taskId }) {
  const { data } = useTaskComments(taskId);
  const { mutate: createComment, isPending } = useCreateComment();
  const [text, setText] = useState('');
  const comments = data?.comments ?? [];

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    createComment({ taskId, content: text }, { onSuccess: () => setText('') });
  };

  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-text">
        Thảo luận <span className="font-normal text-text-secondary tabular-nums">({comments.length})</span>
      </h3>
      {comments.length > 0 && (
        <ul className="mb-4 flex flex-col gap-4">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-3">
              <Avatar name={c.author?.fullName} src={c.author?.avatarUrl} />
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-medium text-text">{c.author?.fullName}</span>{' '}
                  <span className="text-xs text-text-secondary" title={formatDateTimeVN(c.createdAt)}>
                    {timeAgo(c.createdAt)}
                  </span>
                </p>
                <p className="mt-1 text-sm whitespace-pre-wrap text-text">{c.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={send} className="flex flex-col gap-2">
        <Textarea
          label="Viết bình luận"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ví dụ: Đã đổi sang bản lề giảm chấn theo yêu cầu của chủ nhà…"
        />
        <div className="flex justify-end">
          <Button type="submit" variant="secondary" icon={Send} loading={isPending} disabled={!text.trim()}>
            Gửi bình luận
          </Button>
        </div>
      </form>
    </section>
  );
}

function TaskEditForm({ task, onDone }) {
  const { mutate: updateTask, isPending } = useUpdateTask();
  const [form, setForm] = useState(() => ({
    title: task.title,
    description: task.description ?? '',
    dueDate: toDateInput(task.dueDate),
    assigneeId: task.assigneeId ? String(task.assigneeId) : '',
    priority: task.priority ?? 'MEDIUM',
  }));
  const [error, setError] = useState('');

  const projectQuery = useQuery({
    queryKey: ['projects', String(task.projectId)],
    queryFn: () => fetchProjectById(task.projectId),
    enabled: Boolean(task.projectId),
  });
  const memberOptions = (projectQuery.data?.members ?? [])
    .filter((m) => m.user && (!task.warrantyRequestId || (m.roleInProject === 'WORKER' && ['STAFF', 'MANAGER'].includes(m.user.role))))
    .map((m) => ({ value: String(m.user.id), label: `${m.user.fullName} (${PROJECT_ROLE_LABELS[m.roleInProject] ?? m.roleInProject})` }));

  const set = (field) => (value) => setForm((prev) => ({ ...prev, [field]: value }));

  // Chỉ gửi những trường đã đổi.
  const save = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Nhập tên công việc');
      return;
    }
    const changes = {};
    if (form.title !== task.title) changes.title = form.title;
    if (form.description !== (task.description ?? '')) changes.description = form.description;
    if (form.dueDate !== toDateInput(task.dueDate)) changes.dueDate = form.dueDate || null;
    const assigneeId = form.assigneeId === '' ? null : Number(form.assigneeId);
    if (assigneeId !== (task.assigneeId ?? null)) changes.assigneeId = assigneeId;
    if (form.priority !== task.priority) changes.priority = form.priority;

    if (Object.keys(changes).length === 0) {
      onDone();
      return;
    }
    updateTask(
      { taskId: task.id, updateData: changes },
      {
        onSuccess: () => {
          toast.success('Đã lưu công việc');
          onDone();
        },
      },
    );
  };

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-4">
      <Input label="Tên công việc" required value={form.title} error={error} onChange={(e) => { set('title')(e.target.value); setError(''); }} />
      <Select
        label="Người làm"
        value={form.assigneeId}
        onChange={(e) => set('assigneeId')(e.target.value)}
        options={task.warrantyRequestId ? memberOptions :
          [{ value: '', label: projectQuery.isLoading ? 'Đang tải thành viên…' : 'Chưa giao' }, ...memberOptions]}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DateInput label="Hạn hoàn thành" value={form.dueDate} onChange={set('dueDate')} />
        <Select label="Độ ưu tiên" options={PRIORITY_OPTIONS} value={form.priority} onChange={(e) => set('priority')(e.target.value)} />
      </div>
      <Textarea label="Mô tả" rows={6} value={form.description} onChange={(e) => set('description')(e.target.value)} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone} disabled={isPending}>
          Hủy
        </Button>
        <Button type="submit" loading={isPending}>
          Lưu thay đổi
        </Button>
      </div>
    </form>
  );
}
