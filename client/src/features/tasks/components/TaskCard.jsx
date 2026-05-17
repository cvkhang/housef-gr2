import { MoreHorizontal, User, Calendar, Paperclip, CheckCircle, Upload, Image } from 'lucide-react';
import { formatDate, isToday, isPastDate } from '../../../lib/utils';
import { useNavigate } from 'react-router-dom';

export default function TaskCard({ task, onUploadClick }) {
  const navigate = useNavigate();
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
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('taskId', task.id);
        e.dataTransfer.setData('sourceStatus', task.status);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={() => navigate(`/tasks/${task.id}`)}
      className={`bg-surface-container-highest p-5 group hover:bg-surface-bright cubic-transition cursor-grab active:cursor-grabbing relative overflow-hidden ${task.status === 'DONE' ? 'opacity-80 hover:opacity-100' : ''}`}
    >
      {isOverdue && <div className="absolute top-0 left-0 w-1 h-full bg-error"></div>}
      
      <div className="flex justify-between items-start mb-4">
        {task.status === 'DONE' ? (
           <div className="flex items-center text-[10px] font-bold text-success tracking-widest uppercase">
             <CheckCircle size={14} className="mr-1" /> Hoàn thành
           </div>
        ) : (
          <span className={`${getPriorityColor(task.priority)} text-[10px] font-bold uppercase tracking-widest px-2 py-1`}>
            {task.priority === 'URGENT' ? 'Khẩn cấp' : task.priority === 'HIGH' ? 'Cao' : task.priority === 'MEDIUM' ? 'Trung bình' : task.priority === 'LOW' ? 'Thấp' : 'Bình thường'}
          </span>
        )}
        <MoreHorizontal className="text-on-surface-variant opacity-0 group-hover:opacity-100" size={20} />
      </div>

      <h4 className={`text-on-surface font-bold text-lg leading-tight mb-6 ${task.status === 'DONE' ? 'line-through decoration-on-surface-variant/40' : ''}`}>
        {task.title}
      </h4>

      <div className="flex flex-col space-y-4">
        <div className="flex items-center text-xs text-on-surface-variant">
          <User size={14} className="mr-2" />
          <span>{task.assignee?.fullName || 'Chưa chỉ định'}</span>
        </div>
        
        {task.status === 'PENDING_REVIEW' && (
          <div className="w-full bg-surface-container text-[10px] text-primary p-2 text-center border border-primary/5 tracking-widest uppercase font-bold">
            Cần duyệt
          </div>
        )}

        <div className={`flex items-center text-xs ${isOverdue ? 'text-error font-bold' : dueToday ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
          <Calendar size={14} className="mr-2" />
          <span>{isOverdue ? 'Quá hạn' : dueToday ? 'Hôm nay' : formatDate(task.dueDate)}</span>
        </div>

        {/* Indicators for Attachments & Evidences */}
        {(task.attachments?.length > 0 || task.evidences?.length > 0) && (
          <div className="flex items-center gap-4 text-on-surface-variant text-xs pt-2 font-medium">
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

        {task.status === 'IN_PROGRESS' && onUploadClick && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onUploadClick();
            }}
            className="w-full mt-2 bg-primary/10 text-primary py-2 text-[10px] font-bold tracking-widest uppercase hover:bg-primary hover:text-on-primary transition-colors flex items-center justify-center gap-2"
          >
            <Upload size={14} /> Điền Báo cáo
          </button>
        )}
      </div>
    </div>
  );
}
