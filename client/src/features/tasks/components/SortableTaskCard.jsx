import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MoreHorizontal, User, Calendar, Paperclip, CheckCircle, Upload, Image } from 'lucide-react';
import { formatDate, isToday, isPastDate } from '../../../lib/utils';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SortableTaskCard({ task, onUploadClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'URGENT': return 'bg-error/20 text-error';
      case 'HIGH': return 'bg-error/10 text-error';
      case 'MEDIUM': return 'bg-primary/20 text-primary';
      case 'LOW': return 'bg-outline-variant/20 text-on-surface-variant';
      default: return 'bg-surface-container text-on-surface';
    }
  };

  const isOverdue = task.dueDate && isPastDate(new Date(task.dueDate)) && task.status !== 'DONE';
  const dueToday = task.dueDate && isToday(new Date(task.dueDate)) && task.status !== 'DONE';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => navigate(`/tasks/${task.id}`, { state: { backgroundLocation: location } })}
      className={`bg-surface-container-highest p-5 group hover:bg-surface-bright cubic-transition cursor-grab active:cursor-grabbing relative overflow-hidden ${task.status === 'DONE' ? 'opacity-80 hover:opacity-100' : ''} ${isDragging ? 'ring-2 ring-primary shadow-xl scale-[1.02] z-50' : 'shadow-sm'}`}
    >
      {isOverdue && <div className="absolute top-0 left-0 w-1 h-full bg-error"></div>}
      
      <div className="flex justify-between items-start mb-4">
        {task.status === 'DONE' ? (
           <div className="flex items-center text-[10px] font-bold text-success tracking-widest uppercase">
             <CheckCircle size={14} className="mr-1" /> Hoàn thành
           </div>
        ) : (
          <div className="flex flex-wrap gap-2 items-start flex-1 mr-2">
            <span className={`${getPriorityColor(task.priority)} text-[10px] font-bold uppercase tracking-widest px-2 py-1`}>
              {task.priority === 'URGENT' ? 'Khẩn cấp' : task.priority === 'HIGH' ? 'Cao' : task.priority === 'MEDIUM' ? 'Trung bình' : task.priority === 'LOW' ? 'Thấp' : 'Bình thường'}
            </span>
            {task.project?.name && (
               <span className="bg-surface-container-high border border-outline-variant/10 text-on-surface-variant text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded max-w-full break-words text-left leading-relaxed">
                 {task.project.name}
               </span>
            )}
          </div>
        )}
        <button className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:bg-surface-container-high rounded p-1" onClick={e => e.stopPropagation()}>
          <MoreHorizontal size={16} />
        </button>
      </div>

      <h4 className={`text-on-surface font-bold text-[15px] leading-tight mb-4 ${task.status === 'DONE' ? 'line-through decoration-on-surface-variant/40' : ''}`}>
        {task.title}
      </h4>

      <div className="flex flex-col space-y-3">
        {task.status === 'PENDING_REVIEW' && (
          <div className="w-full bg-surface-container text-[10px] text-primary p-2 text-center border border-primary/5 tracking-widest uppercase font-bold">
            Cần duyệt
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-on-surface-variant">
            {task.assignee ? (
              <div className="flex items-center gap-2" title={task.assignee.fullName}>
                <img src={task.assignee.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(task.assignee.fullName)}&background=c89f59&color=000`} alt={task.assignee.fullName} className="w-5 h-5 grayscale rounded" />
              </div>
            ) : (
              <div className="flex items-center gap-1 opacity-50" title="Chưa chỉ định">
                <User size={14} />
              </div>
            )}
            
            {/* Indicators for Attachments & Evidences */}
            {(task.attachments?.length > 0 || task.evidences?.length > 0) && (
              <div className="flex items-center gap-2 opacity-60 ml-2">
                {task.attachments?.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Paperclip size={14} /> <span>{task.attachments.length}</span>
                  </div>
                )}
                {task.evidences?.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Image size={14} /> <span>{task.evidences.length}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className={`flex items-center text-[11px] font-medium ${isOverdue ? 'text-error font-bold' : dueToday ? 'text-primary' : 'text-on-surface-variant/70'}`}>
            <Calendar size={12} className="mr-1" />
            <span>{isOverdue ? 'Quá hạn' : dueToday ? 'Hôm nay' : formatDate(task.dueDate)}</span>
          </div>
        </div>

        {task.status === 'IN_PROGRESS' && onUploadClick && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onUploadClick();
            }}
            className="w-full mt-1 bg-primary/10 text-primary py-1.5 text-[10px] font-bold tracking-widest uppercase hover:bg-primary hover:text-on-primary transition-colors flex items-center justify-center gap-2 rounded-sm"
          >
            <Upload size={12} /> Báo cáo
          </button>
        )}
      </div>
    </div>
  );
}
