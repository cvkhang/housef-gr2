import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Image, Paperclip, Upload } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import Avatar from '../../../components/ui/Avatar';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import { PRIORITY_LABELS } from '../../../lib/constants';
import { formatDateVN } from '../../../lib/format';
import { isPastDate, isToday } from '../../../lib/utils';

export default function SortableTaskCard({ task, onUploadClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'Task', task },
  });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const open = () => navigate(`/tasks/${task.id}`, { state: { backgroundLocation: location } });

  const active = task.status !== 'DONE' && task.status !== 'CANCELLED';
  const isOverdue = active && task.dueDate && isPastDate(task.dueDate);
  const dueToday = active && task.dueDate && isToday(task.dueDate);
  const attachmentCount = task.attachments?.length ?? 0;
  const evidenceCount = task.evidences?.length ?? 0;

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter') open();
      }}
      aria-label={task.title}
      className={`cursor-grab rounded-md border bg-surface p-3 transition-colors duration-150 ease-out hover:border-border-strong active:cursor-grabbing ${
        isDragging ? 'border-brand opacity-40' : 'border-border'
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {task.priority && <Badge>{PRIORITY_LABELS[task.priority]}</Badge>}
        {task.project?.name && <span className="min-w-0 truncate text-xs text-text-secondary">{task.project.name}</span>}
      </div>

      <h4 className={`mt-2 text-sm font-medium ${task.status === 'DONE' ? 'text-text-secondary' : 'text-text'}`}>{task.title}</h4>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-text-secondary">
        <div className="flex min-w-0 items-center gap-2">
          {task.assignee ? (
            <span className="flex min-w-0 items-center gap-1.5" title={task.assignee.fullName}>
              <Avatar name={task.assignee.fullName} src={task.assignee.avatarUrl} size="sm" />
              <span className="truncate">{task.assignee.fullName}</span>
            </span>
          ) : (
            <span>Chưa giao</span>
          )}
          {attachmentCount > 0 && (
            <span className="flex items-center gap-0.5 tabular-nums" title={`${attachmentCount} tệp đính kèm`}>
              <Paperclip size={14} strokeWidth={1.75} aria-hidden="true" />
              {attachmentCount}
            </span>
          )}
          {evidenceCount > 0 && (
            <span className="flex items-center gap-0.5 tabular-nums" title={`${evidenceCount} ảnh minh chứng`}>
              <Image size={14} strokeWidth={1.75} aria-hidden="true" />
              {evidenceCount}
            </span>
          )}
        </div>
        {task.dueDate && (
          <span
            className={`flex shrink-0 items-center gap-1 tabular-nums ${isOverdue ? 'font-medium text-danger' : dueToday ? 'font-medium text-warning' : ''}`}
          >
            <Calendar size={14} strokeWidth={1.75} aria-hidden="true" />
            {isOverdue ? 'Quá hạn' : dueToday ? 'Hôm nay' : formatDateVN(task.dueDate)}
          </span>
        )}
      </div>

      {task.status === 'IN_PROGRESS' && onUploadClick && (
        <Button
          variant="secondary"
          size="sm"
          icon={Upload}
          className="mt-3 w-full"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onUploadClick();
          }}
        >
          Gửi minh chứng
        </Button>
      )}
    </article>
  );
}
