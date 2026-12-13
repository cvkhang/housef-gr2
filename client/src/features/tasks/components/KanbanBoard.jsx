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
import TaskReviewDrawer from './task-review-drawer';
import EvidenceUploadDrawer from './evidence-upload-drawer';
import useAuthStore from '../../../stores/useAuthStore';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { TASK_STATUS_LABELS } from '../../../lib/constants';

const COLUMNS = ['TODO', 'IN_PROGRESS', 'PENDING_REVIEW', 'DONE'];

function KanbanColumn({ statusKey, tasks, isLoading, onUploadClick, onAddCardClick, onAddCardInline, activeProjectId }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const { setNodeRef } = useDroppable({
    id: statusKey,
    data: { type: 'Column', columnId: statusKey },
  });

  const handleAddSubmit = () => {
    if (!newTaskTitle.trim()) {
      setIsAdding(false);
      return;
    }
    if (!activeProjectId) {
      // Bảng chung nhiều dự án: chưa biết thêm vào dự án nào.
      toast.error('Chọn một dự án ở bộ lọc phía trên để thêm nhanh công việc.');
      return;
    }
    onAddCardInline(newTaskTitle, statusKey);
    setNewTaskTitle('');
    setIsAdding(false);
  };

  const canAdd = onAddCardInline || onAddCardClick;

  return (
    <section
      aria-label={TASK_STATUS_LABELS[statusKey]}
      className="flex max-h-full w-72 shrink-0 flex-col rounded-md border border-border bg-subtle"
    >
      <header className="flex h-10 items-center justify-between px-3">
        <h3 className="text-sm font-medium text-text">{TASK_STATUS_LABELS[statusKey]}</h3>
        <span className="text-sm text-text-secondary tabular-nums">{tasks.length}</span>
      </header>

      <div ref={setNodeRef} className="min-h-24 flex-1 overflow-x-hidden overflow-y-auto px-2 pb-2">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2">
            {isLoading
              ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
              : tasks.map((task) => (
                  <SortableTaskCard
                    key={task.id}
                    task={task}
                    onUploadClick={onUploadClick ? () => onUploadClick(task.id) : undefined}
                  />
                ))}
          </div>
        </SortableContext>

        {isAdding && (
          <div className="mt-2">
            <textarea
              autoFocus
              aria-label="Tên công việc mới"
              className="w-full resize-none rounded-md border border-border-input bg-surface p-2 text-base text-text placeholder:text-text-tertiary focus:border-brand focus:outline-none md:text-sm"
              rows={3}
              placeholder="Ví dụ: Lắp tủ bếp trên…"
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
            <div className="mt-2 flex gap-2">
              <Button size="sm" onClick={handleAddSubmit}>
                Thêm công việc
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                Hủy
              </Button>
            </div>
          </div>
        )}
      </div>

      {!isAdding && canAdd && (
        <div className="border-t border-border p-2">
          <Button
            variant="ghost"
            size="sm"
            icon={Plus}
            className="w-full justify-start"
            onClick={() => (onAddCardInline ? setIsAdding(true) : onAddCardClick())}
          >
            Thêm công việc
          </Button>
        </div>
      )}
    </section>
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
      <div className="relative -mx-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
        <div className="flex min-w-max items-start gap-3">
          {COLUMNS.map((status) => (
            <KanbanColumn
              key={status}
              statusKey={status}
              tasks={groupedTasks[status]}
              isLoading={isLoading}
              onUploadClick={onUploadClick}
              onAddCardClick={onAddCardClick}
              onAddCardInline={onAddCardInline}
              activeProjectId={activeProjectId}
            />
          ))}
        </div>
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeTask ? <SortableTaskCard task={activeTask} /> : null}
      </DragOverlay>

      {/* Reusable Evaluation Modal */}
      <TaskReviewDrawer 
        isOpen={reviewData.isOpen}
        task={reviewData.task}
        targetStatus={reviewData.targetStatus}
        onClose={() => setReviewData({ ...reviewData, isOpen: false })}
      />

      {/* Submission Modal */}
      <EvidenceUploadDrawer
        isOpen={evidenceModal.isOpen}
        taskId={evidenceModal.taskId}
        onClose={() => setEvidenceModal({ ...evidenceModal, isOpen: false })}
      />
    </DndContext>
  );
}
