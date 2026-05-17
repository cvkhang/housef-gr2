import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import SortableTaskCard from './SortableTaskCard';
import Skeleton from '../../../components/ui/Skeleton';
import { useDroppable } from '@dnd-kit/core';
import TaskReviewModal from './TaskReviewModal';
import EvidenceUploadModal from './EvidenceUploadModal';
import useAuthStore from '../../../stores/useAuthStore';

// Internal Column Component
function KanbanColumn({ title, statusKey, colorClass, tasks, isLoading, onUploadClick, onAddCardClick, onAddCardInline, activeProjectId }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  
  const { setNodeRef } = useDroppable({
    id: statusKey,
    data: {
      type: 'Column',
      columnId: statusKey,
    }
  });

  const taskIds = tasks.map(t => t.id);

  const handleAddSubmit = () => {
    if (!newTaskTitle.trim()) {
      setIsAdding(false);
      return;
    }
    
    if (activeProjectId) {
      // Direct inline create
      onAddCardInline(newTaskTitle, statusKey);
      setNewTaskTitle('');
      setIsAdding(false);
    } else {
      // Global board needs project selection, so open full modal
      // We pass title maybe? Let's just open modal.
      alert('Vui lòng chọn một Dự án ở Bộ lọc phía trên để thêm thẻ nhanh.');
    }
  };

  return (
    <div className="w-[320px] flex flex-col h-full max-h-full bg-surface-container-high/80 rounded-xl shrink-0 overflow-hidden outline outline-1 outline-outline-variant/10 shadow-sm">
      <div className={`flex items-center justify-between px-4 py-3 cursor-grab bg-surface-container-high z-10 shadow-sm ${statusKey === 'PENDING_REVIEW' ? 'border-b border-primary/40' : ''}`}>
        <h3 className={`text-[11px] font-bold uppercase tracking-widest ${colorClass}`}>{title}</h3>
        <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${statusKey === 'PENDING_REVIEW' ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
          {tasks.length}
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 custom-scrollbar" ref={setNodeRef}>
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-2 min-h-[100px] p-1">
            {isLoading ? (
              Array(2).fill(0).map((_, i) => <Skeleton key={i} className="h-32 w-full mb-3 shadow-md rounded-lg bg-surface-container-highest" />)
            ) : tasks.length > 0 ? (
              tasks.map(task => (
                <SortableTaskCard 
                  key={task.id} 
                  task={task} 
                  onUploadClick={onUploadClick ? () => onUploadClick(task.id) : undefined} 
                />
              ))
            ) : null}
          </div>
        </SortableContext>
        
        {isAdding && (
          <div className="p-1 mt-2">
            <textarea
              autoFocus
              className="w-full bg-surface-container-highest text-on-surface p-3 rounded-lg shadow-md resize-none outline-none focus:ring-1 focus:ring-primary text-[15px]"
              rows={3}
              placeholder="Nhập tiêu đề công việc..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAddSubmit();
                }
                if (e.key === 'Escape') setIsAdding(false);
              }}
            />
            <div className="flex items-center mt-2 space-x-2">
               <button 
                 onClick={handleAddSubmit}
                 className="bg-primary text-on-primary text-xs font-bold px-4 py-1.5 rounded hover:bg-primary-dim transition-colors"
               >
                 Thêm thẻ
               </button>
               <button 
                 onClick={() => setIsAdding(false)}
                 className="text-on-surface-variant hover:text-on-surface p-1 rounded hover:bg-surface-container-highest transition-colors"
               >
                 ✕
               </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Footer Add Button */}
      {!isAdding && onAddCardClick && (
         <div className="p-2 border-t border-outline-variant/5 bg-surface-container-high/50">
           <button 
             onClick={() => setIsAdding(true)}
             className="w-full text-left px-3 py-2 text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-colors rounded-lg flex items-center group"
           >
             <span className="mr-2 text-lg leading-none group-hover:text-primary transition-colors">+</span> Thêm Thẻ
           </button>
         </div>
      )}
    </div>
  );
}

export default function KanbanBoard({ tasks, isLoading, onTaskStatusChange, onUploadClick, onAddCardClick, onAddCardInline, activeProjectId }) {
  const [activeTask, setActiveTask] = useState(null);
  const { user } = useAuthStore();
  
  // Evaluation Modal State
  const [reviewData, setReviewData] = useState({
    isOpen: false,
    task: null,
    targetStatus: null
  });

  const [evidenceModal, setEvidenceModal] = useState({
    isOpen: false,
    taskId: null
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Require 5px movement before drag starts
      },
    }),
    useSensor(KeyboardSensor)
  );

  const groupedTasks = {
    TODO: tasks.filter(t => t.status === 'TODO'),
    IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS'),
    PENDING_REVIEW: tasks.filter(t => t.status === 'PENDING_REVIEW'),
    DONE: tasks.filter(t => t.status === 'DONE'),
  };

  const handleDragStart = (event) => {
    const { active } = event;
    const { data } = active;
    if (data.current?.type === 'Task') {
      setActiveTask(data.current.task);
    }
  };

  const handleDragEnd = (event) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeTaskData = active.data.current?.task;
    if (!activeTaskData) return;

    let targetStatus = over.data.current?.columnId || over.data.current?.task?.status;

    // Wait, column itself isn't a sortable so its id is statusKey
    // if we drop on a card, over is the sortable card which has status
    if (over.data.current?.type === 'Column') {
      targetStatus = over.data.current?.columnId;
    } else if (over.data.current?.type === 'Task') {
      targetStatus = over.data.current?.task?.status;
    }

    if (targetStatus && targetStatus !== activeTaskData.status) {
      // Logic for Evaluation Popup requirement
      const isManager = user?.role === 'ADMIN' || user?.role === 'MANAGER';
      const fromPending = activeTaskData.status === 'PENDING_REVIEW';
      const toDone = targetStatus === 'DONE';
      const toInProgress = targetStatus === 'IN_PROGRESS';

      if (isManager && fromPending && (toDone || toInProgress)) {
        // Trigger Evaluation Modal
        setReviewData({
          isOpen: true,
          task: activeTaskData,
          targetStatus: targetStatus
        });
      } else if (activeTaskData.status === 'IN_PROGRESS' && targetStatus === 'PENDING_REVIEW') {
        // Trigger Evidence Modal for Staff
        setEvidenceModal({
          isOpen: true,
          taskId: activeTaskData.id
        });
      } else {
        // Regular transition
        onTaskStatusChange(activeTaskData.id, targetStatus);
      }
    }
  };

  const dropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.5',
        },
      },
    }),
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex space-x-3 h-full min-w-max items-start">
        <KanbanColumn 
          title="Cần làm" 
          statusKey="TODO" 
          colorClass="text-on-surface-variant" 
          tasks={groupedTasks['TODO']} 
          isLoading={isLoading}
          onUploadClick={onUploadClick}
          onAddCardClick={onAddCardClick}
          onAddCardInline={onAddCardInline}
          activeProjectId={activeProjectId}
        />
        <KanbanColumn 
          title="Đang tiến hành" 
          statusKey="IN_PROGRESS" 
          colorClass="text-primary" 
          tasks={groupedTasks['IN_PROGRESS']} 
          isLoading={isLoading}
          onUploadClick={onUploadClick}
          onAddCardClick={onAddCardClick}
          onAddCardInline={onAddCardInline}
          activeProjectId={activeProjectId}
        />
        <KanbanColumn 
          title="Chờ duyệt" 
          statusKey="PENDING_REVIEW" 
          colorClass="text-on-surface" 
          tasks={groupedTasks['PENDING_REVIEW']} 
          isLoading={isLoading}
          onUploadClick={onUploadClick}
          onAddCardClick={onAddCardClick}
          onAddCardInline={onAddCardInline}
          activeProjectId={activeProjectId}
        />
        <KanbanColumn 
          title="Hoàn thành" 
          statusKey="DONE" 
          colorClass="text-on-surface-variant" 
          tasks={groupedTasks['DONE']} 
          isLoading={isLoading}
          onUploadClick={onUploadClick}
          onAddCardClick={onAddCardClick}
          onAddCardInline={onAddCardInline}
          activeProjectId={activeProjectId}
        />
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeTask ? <SortableTaskCard task={activeTask} /> : null}
      </DragOverlay>

      {/* Reusable Evaluation Modal */}
      <TaskReviewModal 
        isOpen={reviewData.isOpen}
        task={reviewData.task}
        targetStatus={reviewData.targetStatus}
        onClose={() => setReviewData({ ...reviewData, isOpen: false })}
      />

      {/* Submission Modal */}
      <EvidenceUploadModal
        isOpen={evidenceModal.isOpen}
        taskId={evidenceModal.taskId}
        onClose={() => setEvidenceModal({ ...evidenceModal, isOpen: false })}
      />
    </DndContext>
  );
}
