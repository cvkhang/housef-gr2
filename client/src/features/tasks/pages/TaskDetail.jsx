import { useState, useEffect, useRef, useMemo } from 'react';
import {
  X, History, Trash2, Pencil, Check, XCircle, Send, Upload,
  Camera, Paperclip, Calendar, User, Flag, MessageSquare,
  ExternalLink, Download, Clock, ChevronLeft, Loader2, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  useTaskDetails,
  useUpdateTaskStatus,
  useUpdateTask,
  useDeleteTask,
  useUploadTaskAttachment,
  useTaskComments,
  useCreateComment,
  useUploadEvidence
} from '../hooks/useTasks';
import { fetchProjectById } from '../../projects/api/projectApi';
import Skeleton from '../../../components/ui/Skeleton';
import useAuthStore from '../../../stores/useAuthStore';
import TaskReviewModal from '../components/TaskReviewModal';
import EvidenceUploadModal from '../components/EvidenceUploadModal';
import { TASK_STATUS_LABELS, PRIORITY, PROJECT_ROLE_LABELS } from '../../../lib/constants';

const PRIORITY_LABELS = {
  LOW: 'Thấp',
  MEDIUM: 'Trung bình',
  HIGH: 'Cao',
  URGENT: 'Khẩn cấp'
};

const PRIORITY_COLORS = {
  LOW: 'text-info bg-info/10 border-info/20',
  MEDIUM: 'text-warning bg-warning/10 border-warning/20',
  HIGH: 'text-orange bg-orange/10 border-orange/20',
  URGENT: 'text-danger bg-danger/10 border-danger/20'
};

export default function TaskDetail() {
  const navigate = useNavigate();
  const { taskId } = useParams();
  const { user } = useAuthStore();

  const { data: task, isLoading } = useTaskDetails(taskId);

  const { mutate: updateStatus } = useUpdateTaskStatus();
  const { mutate: updateTask, isPending: isUpdating } = useUpdateTask();
  const { mutate: deleteTask } = useDeleteTask();
  const { mutate: uploadAttachment, isPending: isUploadingAttachment } = useUploadTaskAttachment();
  const { data: commentsData } = useTaskComments(taskId);
  const { mutate: createComment, isPending: isSendingComment } = useCreateComment();

  // Editing State
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    assigneeId: '',
    priority: ''
  });

  // Modals state
  const [reviewModalData, setReviewModalData] = useState({ isOpen: false, targetStatus: null });
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [commentText, setCommentText] = useState('');

  // Fetch project members for assignee dropdown
  const { data: project, isLoading: isLoadingProject } = useQuery({
    queryKey: ['projects', task?.projectId],
    queryFn: () => fetchProjectById(task?.projectId),
    enabled: !!task?.projectId && isEditing,
  });
  const projectMembers = project?.members || [];

  // --------------------------------------------------------------------------
  // Group evidences by submission batches interleaved with reviews
  // --------------------------------------------------------------------------
  const submissionBatches = useMemo(() => {
    if (!task) return [];

    const sortedReviews = [...(task.reviews || [])].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const sortedEvidences = [...(task.evidences || [])].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    const batches = [];
    let currentBatchEvidences = [];
    let reviewIdx = 0;

    sortedEvidences.forEach(ev => {
      // If current evidence was uploaded after current review, it belongs to NEXT batch
      while (reviewIdx < sortedReviews.length && new Date(ev.createdAt) > new Date(sortedReviews[reviewIdx].createdAt)) {
        batches.push({
          id: `batch-${reviewIdx}`,
          evidences: currentBatchEvidences,
          review: sortedReviews[reviewIdx],
          timestamp: sortedReviews[reviewIdx].createdAt
        });
        currentBatchEvidences = [];
        reviewIdx++;
      }
      currentBatchEvidences.push(ev);
    });

    // Add any reviews that didn't have accompanying evidences or happened after last evidence
    while (reviewIdx < sortedReviews.length) {
      batches.push({
        id: `batch-${reviewIdx}`,
        evidences: currentBatchEvidences,
        review: sortedReviews[reviewIdx],
        timestamp: sortedReviews[reviewIdx].createdAt
      });
      currentBatchEvidences = [];
      reviewIdx++;
    }

    // If there are leftover evidences, they are the "Current Submission" (no review yet)
    if (currentBatchEvidences.length > 0) {
      batches.push({
        id: 'latest',
        evidences: currentBatchEvidences,
        review: null,
        timestamp: currentBatchEvidences[0].createdAt
      });
    }

    return batches;
  }, [task]);

  useEffect(() => {
    if (task) {
      setEditForm({
        title: task.title,
        description: task.description || '',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        assigneeId: task.assigneeId ?? '',
        priority: task.priority ?? 'MEDIUM'
      });
    }
  }, [task]);

  const handleSave = () => {
    const updateData = {};
    let hasChanges = false;

    if (editForm.title.trim() && editForm.title !== task.title) {
      updateData.title = editForm.title;
      hasChanges = true;
    }
    if (editForm.description !== (task.description || '')) {
      updateData.description = editForm.description;
      hasChanges = true;
    }
    const currentDueDate = task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '';
    if (editForm.dueDate !== currentDueDate) {
      updateData.dueDate = editForm.dueDate || null;
      hasChanges = true;
    }
    const newAssigneeId = editForm.assigneeId === '' ? null : Number(editForm.assigneeId);
    if (newAssigneeId !== (task.assigneeId ?? null)) {
      updateData.assigneeId = newAssigneeId;
      hasChanges = true;
    }
    if (editForm.priority && editForm.priority !== task.priority) {
      updateData.priority = editForm.priority;
      hasChanges = true;
    }

    if (hasChanges) {
      updateTask({ taskId, updateData }, {
        onSuccess: () => {
          setIsEditing(false);
          toast.success('Đã lưu thay đổi.');
        }
      });
    } else {
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
      assigneeId: task.assigneeId ?? '',
      priority: task.priority ?? 'MEDIUM'
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm('Bạn có chắc chắn muốn xóa công việc này? Thao tác không thể hoàn tác.')) {
      deleteTask(taskId, { onSuccess: () => navigate(-1) });
    }
  };

  const handleClose = () => navigate(-1);

  const handleAttachmentUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    uploadAttachment({ taskId, files }, {
      onSuccess: () => {
        toast.success('Đã tải lên tài liệu đính kèm.');
        e.target.value = null;
      }
    });
  };

  const handleSendComment = () => {
    if (!commentText.trim()) return;
    createComment({ taskId, content: commentText }, {
      onSuccess: () => setCommentText('')
    });
  };

  const handleStartTask = () => {
    updateStatus({ taskId, status: 'IN_PROGRESS' }, {
      onSuccess: () => toast.success('Đã bắt đầu thực hiện công việc.')
    });
  };

  const isManager = user?.role === 'ADMIN' || user?.role === 'MANAGER' || user?.role === 'BOD';

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div className="bg-surface-container-low w-full max-w-6xl h-[90vh] p-12 overflow-hidden shadow-2xl border border-outline-variant/10">
          <div className="flex gap-12 h-full">
            <div className="w-2/3 space-y-8">
              <Skeleton className="h-12 w-3/4 mb-4" />
              <Skeleton className="h-4 w-1/4 mb-8" />
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
            <div className="w-1/3 bg-surface-container h-full p-8">
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-8 bg-black/90 backdrop-blur-md overflow-hidden">
      <div className="bg-surface-container-low w-full max-w-7xl h-full md:h-[95vh] flex flex-col md:flex-row shadow-2xl border border-outline-variant/5 overflow-hidden animate-in fade-in zoom-in duration-300">

        {/* Left Side: Main Content (Scrollable) */}
        <div className="flex-1 flex flex-col h-full overflow-y-auto no-scrollbar bg-surface border-r border-outline-variant/5">
          {/* Top Navigation / Status Header */}
          <div className="sticky top-0 z-20 bg-surface/90 backdrop-blur-md px-8 py-4 flex items-center justify-between border-b border-outline-variant/10">
            <div className="flex items-center gap-4">
              <button onClick={handleClose} className="p-2 -ml-2 hover:bg-surface-container-high transition-colors rounded-full text-on-surface-variant flex items-center gap-2">
                <ChevronLeft size={20} />
                <span className="hidden md:inline text-[10px] font-bold uppercase tracking-widest">Quay lại</span>
              </button>
              <div className="h-4 w-[1px] bg-outline-variant/20 mx-2" />
            </div>

            <div className="flex items-center gap-3">
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCancelEdit}
                    disabled={isUpdating}
                    className="text-[10px] font-black uppercase tracking-widest px-4 py-2 hover:bg-surface-container-high transition-all disabled:opacity-50"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isUpdating}
                    className="text-[10px] font-black uppercase tracking-widest px-6 py-2 bg-primary text-on-primary shadow-lg shadow-primary/20 hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
                  >
                    {isUpdating && <Loader2 size={12} className="animate-spin" />}
                    Lưu thay đổi
                  </button>
                </div>
              ) : (
                <>
                  {isManager && (
                    <div className="flex items-center bg-surface-container-high rounded-sm p-1">
                      <button onClick={() => setIsEditing(true)} className="p-2 hover:bg-primary/10 hover:text-primary transition-all rounded text-on-surface-variant" title="Chỉnh sửa">
                        <Pencil size={18} />
                      </button>
                      <button onClick={handleDelete} className="p-2 hover:bg-error/10 hover:text-error transition-all rounded text-on-surface-variant" title="Xóa công việc">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="p-8 md:p-14 space-y-12">
            {/* Title Section */}
            <div>
              {isEditing ? (
                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Tiêu đề công việc</label>
                  <input
                    value={editForm.title}
                    onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full text-4xl md:text-5xl font-black bg-surface-container-high border-b-2 border-primary/50 focus:border-primary p-4 outline-none text-on-surface tracking-tight transition-all"
                    placeholder="Nhập tiêu đề..."
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="bg-primary/10 text-primary border border-primary/20 text-[10px] font-bold px-3 py-1 uppercase tracking-widest">
                      {TASK_STATUS_LABELS[task.status]}
                    </span>
                    <span className={`text-[10px] font-bold px-3 py-1 uppercase tracking-widest border ${PRIORITY_COLORS[task.priority]}`}>
                      {PRIORITY_LABELS[task.priority]}
                    </span>
                  </div>
                  <h1 className="text-4xl md:text-6xl font-black tracking-tight text-on-surface leading-[1.1]">
                    {task.title}
                  </h1>
                </div>
              )}
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 border-y border-outline-variant/10">
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                  <User size={12} /> Người làm
                </p>
                {isEditing ? (
                  <div className="relative">
                    <select
                      value={editForm.assigneeId}
                      onChange={e => setEditForm({ ...editForm, assigneeId: e.target.value })}
                      className="w-full bg-surface-container-high text-xs font-bold p-3 outline-none border border-outline-variant/20 focus:border-primary appearance-none pr-8 transition-all"
                    >
                      <option value="">Chưa chỉ định</option>
                      {projectMembers.map(m => (
                        <option key={m.user?.id} value={m.user?.id}>
                          {m.user?.fullName} ({PROJECT_ROLE_LABELS[m.roleInProject] || m.roleInProject})
                        </option>
                      ))}
                    </select>
                    {isLoadingProject && <Loader2 size={14} className="absolute right-8 top-1/2 -translate-y-1/2 animate-spin text-primary" />}
                    <ChevronLeft size={14} className="absolute right-2 top-1/2 -translate-y-1/2 -rotate-90 text-on-surface-variant pointer-events-none" />
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-surface-container text-[11px] font-bold flex items-center justify-center grayscale shadow-sm border border-outline-variant/10 overflow-hidden">
                      {task.assignee?.avatarUrl ? (
                        <img src={task.assignee.avatarUrl} className="w-full h-full object-cover" />
                      ) : <User size={14} className="text-on-surface-variant/40" />}
                    </div>
                    <span className="text-sm font-bold text-on-surface">{task.assignee?.fullName || 'Chưa chỉ định'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                  <Calendar size={12} /> Hạn chốt
                </p>
                {isEditing ? (
                  <input
                    type="date"
                    value={editForm.dueDate}
                    onChange={e => setEditForm({ ...editForm, dueDate: e.target.value })}
                    className="w-full bg-surface-container-high text-xs font-bold p-3 outline-none border border-outline-variant/20 focus:border-primary transition-all"
                  />
                ) : (
                  <div className="flex items-center gap-2 text-on-surface">
                    <span className="text-sm font-black tracking-tight">{task.dueDate ? new Date(task.dueDate).toLocaleDateString('vi-VN') : 'Không có hạn'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                  <Flag size={12} /> Độ ưu tiên
                </p>
                {isEditing ? (
                  <div className="relative">
                    <select
                      value={editForm.priority}
                      onChange={e => setEditForm({ ...editForm, priority: e.target.value })}
                      className="w-full bg-surface-container-high text-xs font-bold p-3 outline-none border border-outline-variant/20 focus:border-primary appearance-none pr-8 transition-all"
                    >
                      {Object.keys(PRIORITY).map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
                    </select>
                    <ChevronLeft size={14} className="absolute right-2 top-1/2 -translate-y-1/2 -rotate-90 text-on-surface-variant pointer-events-none" />
                  </div>
                ) : (
                  <span className={`text-[11px] font-black uppercase tracking-[0.15em] flex items-center gap-1.5 ${PRIORITY_COLORS[task.priority].split(' ')[0]}`}>
                    {PRIORITY_LABELS[task.priority]}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                  <Paperclip size={12} /> Dự án
                </p>
                <div className="text-sm font-black text-on-surface truncate tracking-tight">{task.project?.name || '—'}</div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-4">
              <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-on-surface-variant">Mô tả công việc</h3>
              {isEditing ? (
                <textarea
                  value={editForm.description}
                  onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                  rows={8}
                  className="w-full bg-surface-container-high p-6 text-on-surface outline-none border border-outline-variant/10 focus:border-primary transition-all font-inter leading-relaxed text-sm"
                  placeholder="Nhập nội dung chi tiết..."
                />
              ) : (
                <p className="text-on-surface leading-relaxed text-lg whitespace-pre-wrap font-inter opacity-80 min-h-[100px]">
                  {task.description || 'Không có mô tả chi tiết.'}
                </p>
              )}
            </div>

            {/* Attachments Section */}
            <div className="space-y-8 border-t border-outline-variant/10 pt-12">
              <div className="flex items-center justify-between">
                <h4 className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-on-surface flex items-center gap-2">
                  <Paperclip size={16} className="text-primary" /> Tài liệu đính kèm
                </h4>
                <label className="cursor-pointer group flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-widest bg-primary/5 px-4 py-2 hover:bg-primary/10 transition-all rounded-sm">
                  {isUploadingAttachment ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  <span>Tải lên</span>
                  <input type="file" multiple onChange={handleAttachmentUpload} className="hidden" disabled={isUploadingAttachment} />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {task.attachments?.map(att => (
                  <a
                    key={att.id}
                    href={att.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center p-4 bg-surface-container/30 border border-outline-variant/5 hover:bg-surface-container-high transition-all group"
                  >
                    <div className="w-10 h-10 bg-primary/10 text-primary flex items-center justify-center mr-4 shrink-0 shadow-sm">
                      <Paperclip size={18} className="opacity-70 group-hover:opacity-100" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-on-surface truncate pr-4">{att.fileName}</p>
                      <p className="text-[9px] text-on-surface-variant uppercase tracking-[0.1em] mt-1 font-mono">{att.fileType?.split('/')[1] || 'DOC'}</p>
                    </div>
                    <Download size={14} className="text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity ml-2 shrink-0" />
                  </a>
                ))}
                {(!task.attachments || task.attachments.length === 0) && (
                  <div className="col-span-2 text-center py-10 border border-dashed border-outline-variant/10 rounded-sm opacity-50">
                    <Paperclip size={24} className="mx-auto text-on-surface-variant/20 mb-2" />
                    <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">Không có tệp đính kèm</p>
                  </div>
                )}
              </div>
            </div>

            {/* NEW: Chronological Submission Timeline */}
            <div className="space-y-12 border-t border-outline-variant/10 pt-12">
              <div className="flex items-center justify-between">
                <h4 className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-on-surface flex items-center gap-2">
                  <History size={16} className="text-primary" /> Nhật ký nộp minh chứng {submissionBatches.length > 0 && `(${submissionBatches.length})`}
                </h4>
              </div>

              {submissionBatches.length > 0 ? (
                <div className="space-y-16 pl-4 border-l border-outline-variant/10">
                  {submissionBatches.map((batch, index) => (
                    <div key={batch.id} className="relative">
                      {/* Timeline Connector Dot */}
                      <div className={`absolute -left-[21px] top-0 w-3 h-3 rounded-full border-2 bg-surface ${batch.review?.verdict === 'REJECTED' ? 'border-error' : batch.review?.verdict === 'APPROVED' ? 'border-success' : 'border-primary'}`} />

                      <div className="space-y-6">
                        <div className="flex items-center justify-between">
                          <h5 className="text-[11px] font-black uppercase tracking-widest text-on-surface">
                            Lần nộp #{index + 1} {batch.id === 'latest' && <span className="ml-2 text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">Mới nhất</span>}
                          </h5>
                          <span className="text-[9px] font-mono text-on-surface-variant opacity-50">
                            {new Date(batch.timestamp).toLocaleString('vi-VN')}
                          </span>
                        </div>

                        {/* Photos in this batch */}
                        {batch.evidences.length > 0 ? (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {batch.evidences.map(ev => (
                              <div key={ev.id} className="relative group aspect-square bg-surface-container overflow-hidden ring-1 ring-outline-variant/5 rounded-sm">
                                <img
                                  src={ev.fileUrl}
                                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                                />
                                <a href={ev.fileUrl} target="_blank" rel="noreferrer" className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <ExternalLink size={14} className="text-white" />
                                </a>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[10px] italic text-on-surface-variant opacity-50 p-4 border border-dashed border-outline-variant/10 rounded-sm">
                            Không có hình ảnh đính kèm trong đợt này.
                          </div>
                        )}

                        {/* Review result for this batch */}
                        {batch.review && (
                          <div className={`mt-4 p-5 border-l-2 shadow-sm ${batch.review.verdict === 'REJECTED' ? 'bg-error/5 border-error' : 'bg-success/5 border-success'}`}>
                            <div className="flex items-center justify-between mb-3">
                              <div className={`text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-1.5 ${batch.review.verdict === 'REJECTED' ? 'text-error' : 'text-success'}`}>
                                {batch.review.verdict === 'REJECTED' ? <XCircle size={12} /> : <Check size={12} />}
                                {batch.review.verdict === 'REJECTED' ? 'Bị từ chối' : 'Đã duyệt'}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-bold text-on-surface-variant">Người duyệt: {batch.review.reviewer?.fullName}</span>
                              </div>
                            </div>
                            <p className="text-xs text-on-surface-variant italic leading-relaxed">
                              "{batch.review.comment || 'Không có nhận xét chi tiết.'}"
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-surface-container/20 border border-outline-variant/5 rounded-sm">
                  <Camera size={32} className="mx-auto text-on-surface-variant/10 mb-3" />
                  <p className="text-xs italic text-on-surface-variant font-inter opacity-60">Chưa có lần nộp minh chứng nào.</p>
                </div>
              )}
            </div>

            {/* Comments Feed */}
            <div className="space-y-10 border-t border-outline-variant/10 pt-12 pb-20">
              <div className="flex items-center gap-3">
                <MessageSquare size={18} className="text-primary" />
                <h4 className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-on-surface">Thảo luận ({commentsData?.comments?.length || 0})</h4>
              </div>

              <div className="space-y-8 pl-1 border-l-2 border-outline-variant/5">
                {commentsData?.comments?.map(comment => (
                  <div key={comment.id} className="flex gap-5 group pl-6 relative">
                    <div className="absolute left-[-5px] top-4 w-2 h-2 rounded-full bg-outline-variant/20 ring-4 ring-surface" />

                    <div className="relative">
                      <img
                        src={comment.author?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.author?.fullName || 'U')}&background=191a1b&color=d4af37`}
                        className="w-10 h-10 rounded-sm grayscale transition-all duration-500 group-hover:grayscale-0 shadow-xl border border-outline-variant/10"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-widest text-on-surface">{comment.author?.fullName}</span>
                        <span className="text-[9px] text-on-surface-variant/40 font-mono flex items-center gap-1.5 uppercase tracking-widest">
                          <Clock size={10} /> {new Date(comment.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} • {new Date(comment.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      <div className="bg-surface-container/50 p-5 rounded-sm border border-outline-variant/5 group-hover:border-primary/20 transition-all">
                        <p className="text-sm text-on-surface-variant/90 leading-relaxed font-inter">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <div className="flex items-start gap-4 bg-surface-container-high/40 p-5 border border-outline-variant/10 focus-within:border-primary/30 transition-all">
                  <div className="w-10 h-10 rounded-sm bg-primary/10 flex items-center justify-center text-primary shrink-0 opacity-50 focus-within:opacity-100">
                    <User size={18} />
                  </div>
                  <textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Viết tin nhắn cho đội ngũ..."
                    className="flex-1 bg-transparent text-on-surface text-sm p-2 outline-none resize-none font-inter min-h-[100px]"
                  />
                  <button
                    onClick={handleSendComment}
                    disabled={!commentText.trim() || isSendingComment}
                    className="mt-auto p-3.5 bg-primary text-on-primary hover:bg-primary-dim transition-all disabled:opacity-20 flex items-center justify-center shadow-lg shadow-primary/10"
                  >
                    {isSendingComment ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Lifecycle & Controls */}
        <div className="w-full md:w-[420px] h-full bg-surface-container-low flex flex-col p-10 overflow-y-auto no-scrollbar shadow-inner border-l border-outline-variant/5">
          <h4 className="text-[0.625rem] font-black uppercase tracking-[0.3em] mb-12 text-on-surface-variant border-b border-outline-variant/10 pb-5">
            Quy trình Nghiệm thu
          </h4>

          <div className="flex-1 space-y-10">
            {task.status === 'TODO' ? (
              <div className="space-y-8 animate-in slide-in-from-right duration-500">
                <div className="p-10 bg-surface-container/50 border border-outline-variant/10 text-center space-y-5">
                  <div className="w-16 h-16 bg-surface-container-highest rounded-full flex items-center justify-center mx-auto mb-4">
                    <History size={28} className="text-on-surface-variant" />
                  </div>
                  <div className="space-y-2">
                    <h5 className="text-xl font-bold text-on-surface">Chưa bắt đầu</h5>
                    <p className="text-xs text-on-surface-variant leading-relaxed opacity-60">Nhân sự hiện tại chưa tiếp nhận công việc này.</p>
                  </div>
                </div>
                <button
                  onClick={handleStartTask}
                  className="w-full bg-primary text-on-primary font-black uppercase tracking-[0.25em] text-[11px] py-6 hover:brightness-110 shadow-xl flex items-center justify-center gap-3 group"
                >
                  Bắt đầu thực hiện <ChevronLeft size={14} className="rotate-180 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            ) : task.status === 'IN_PROGRESS' ? (
              <div className="space-y-8 animate-in slide-in-from-right duration-500">
                <div className="p-10 bg-surface-container/50 border border-outline-variant/10 text-center space-y-5 rounded-sm">
                  <div className="relative inline-block">
                    <div className="w-16 h-16 bg-surface-container-highest rounded-full flex items-center justify-center mx-auto mb-2">
                      <Camera size={28} className="text-primary animate-pulse" />
                    </div>
                    <div className="absolute top-0 right-0 w-4 h-4 bg-primary border-4 border-surface-container-low rounded-full" />
                  </div>
                  <div className="space-y-2">
                    <h5 className="text-xl font-bold text-on-surface tracking-tight">Đang thi công</h5>
                    <p className="text-xs text-on-surface-variant leading-relaxed opacity-60">Công việc này đang được triển khai thực tế.</p>
                  </div>
                </div>
                <button
                  onClick={() => setEvidenceModalOpen(true)}
                  className="w-full bg-primary text-on-primary font-black uppercase tracking-[0.25em] text-[11px] py-6 hover:brightness-110 shadow-xl flex items-center justify-center gap-3 group"
                >
                  <Camera size={18} strokeWidth={3} className="text-on-primary" /> Nộp Báo cáo Nghiệm thu
                </button>
              </div>
            ) : task.status === 'PENDING_REVIEW' ? (
              <div className="space-y-8 animate-in slide-in-from-right duration-500">
                <div className="p-10 bg-surface-container/50 border border-outline-variant/10 text-center space-y-5 rounded-sm">
                  <div className="w-16 h-16 bg-surface-container-highest rounded-full flex items-center justify-center mx-auto mb-4">
                    <History size={28} className="text-primary animate-spin-slow" />
                  </div>
                  <div className="space-y-2">
                    <h5 className="text-xl font-bold text-on-surface tracking-tight">Đang kiểm tra</h5>
                    <p className="text-xs text-on-surface-variant leading-relaxed opacity-60">Quản lý cần rà soát lại kết quả và minh chứng hình ảnh.</p>
                  </div>
                </div>

                {isManager ? (
                  <div className="space-y-4">
                    <button
                      onClick={() => setReviewModalData({ isOpen: true, targetStatus: 'DONE' })}
                      className="w-full bg-primary text-on-primary font-black uppercase tracking-[0.25em] text-[11px] py-6 hover:brightness-110 shadow-xl flex items-center justify-center gap-3 group"
                    >
                      <Check size={18} strokeWidth={3} className="group-hover:scale-110 transition-transform" /> Duyệt & Hoàn thành
                    </button>
                    <button
                      onClick={() => setReviewModalData({ isOpen: true, targetStatus: 'IN_PROGRESS' })}
                      className="w-full bg-surface-container text-error font-black uppercase tracking-[0.25em] text-[11px] py-6 hover:brightness-110 shadow-xl flex items-center justify-center gap-3 group"
                    >
                      <XCircle size={18} strokeWidth={2} className="group-hover:scale-110 transition-transform" /> Từ chối / Sửa lại
                    </button>
                  </div>
                ) : (
                  <div className="p-6 bg-surface-container/50 border border-outline-variant/10 text-center italic text-[11px] text-on-surface-variant tracking-wider">
                    Đã gửi yêu cầu nghiệm thu.<br />Vui lòng đợi cấp quản lý phản hồi.
                  </div>
                )}
              </div>
            ) : task.status === 'DONE' ? (
              <div className="space-y-8 animate-in slide-in-from-right duration-500">
                <div className="p-10 bg-surface-container/50 border border-outline-variant/10 text-center space-y-5 rounded-sm">
                  <div className="w-16 h-16 bg-surface-container-highest rounded-full flex items-center justify-center mx-auto mb-2">
                    <Check size={28} strokeWidth={3} className="text-success" />
                  </div>
                  <div className="space-y-2">
                    <h5 className="text-xl font-bold text-on-surface tracking-tight">Đã Hoàn thành</h5>
                    <p className="text-xs text-on-surface-variant leading-relaxed opacity-60">Kết quả đã được đồng bộ vào báo cáo KPI tháng của nhân sự.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-10 bg-surface-container/50 border border-outline-variant/10 text-center opacity-40">
                <h5 className="text-sm font-bold text-on-surface uppercase tracking-widest">{TASK_STATUS_LABELS[task.status] || 'Unknown'}</h5>
              </div>
            )}
          </div>

          {/* Progress Audit */}
          <div className="mt-12 pt-12 border-t border-outline-variant/10 space-y-6">
            <div className="flex items-center justify-between text-[10px] text-on-surface-variant font-black uppercase tracking-[0.2em]">
              <span>Tiến độ giai đoạn</span>
              <span className="text-primary">{task.status === 'DONE' ? '100' : task.status === 'PENDING_REVIEW' ? '90' : task.status === 'IN_PROGRESS' ? '50' : '0'}%</span>
            </div>
            <div className="h-1 bg-surface-container-highest w-full rounded-full overflow-hidden shadow-inner">
              <div
                className="h-full bg-primary transition-all duration-1000 ease-out"
                style={{ width: `${task.status === 'DONE' ? 100 : task.status === 'PENDING_REVIEW' ? 90 : task.status === 'IN_PROGRESS' ? 50 : 0}%` }}
              />
            </div>

            <div className="pt-6 space-y-4">
              <div className="flex items-start gap-4 opacity-50">
                <Clock size={16} className="text-on-surface-variant mt-0.5" />
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Khởi tạo</p>
                  <p className="text-[9px] font-mono whitespace-nowrap">{new Date(task.createdAt).toLocaleString('vi-VN')}</p>
                </div>
              </div>
              <div className="flex items-start gap-4 opacity-50 border-l border-outline-variant/20 ml-2 pl-6">
                <History size={16} className="text-on-surface-variant mt-0.5" />
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Cập nhật cuối</p>
                  <p className="text-[9px] font-mono whitespace-nowrap">{new Date(task.updatedAt).toLocaleString('vi-VN')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals Container */}
      <TaskReviewModal
        isOpen={reviewModalData.isOpen}
        task={task}
        targetStatus={reviewModalData.targetStatus}
        onClose={() => setReviewModalData({ ...reviewModalData, isOpen: false })}
      />

      <EvidenceUploadModal
        isOpen={evidenceModalOpen}
        taskId={taskId}
        onClose={() => setEvidenceModalOpen(false)}
      />
    </div>
  );
}
