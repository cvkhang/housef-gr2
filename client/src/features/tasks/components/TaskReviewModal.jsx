import { useState } from 'react';
import { X, Check, XCircle, FileText, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCreateReview, useTaskDetails } from '../hooks/useTasks';
import Skeleton from '../../../components/ui/Skeleton';

export default function TaskReviewModal({ isOpen, onClose, task, targetStatus }) {
  const { data: fullTask, isLoading: isLoadingDetails } = useTaskDetails(task?.id);
  const { mutate: createReview, isPending: isReviewing } = useCreateReview();
  
  const [qualityScore, setQualityScore] = useState(5);
  const [evidenceScore, setEvidenceScore] = useState(5);
  const [comment, setComment] = useState('');

  if (!isOpen || !task) return null;

  const isApproving = targetStatus === 'DONE';
  const isRejecting = targetStatus === 'IN_PROGRESS';

  const handleSubmit = () => {
    if (isRejecting && !comment.trim()) {
      toast.error('Vui lòng ghi lý do từ chối');
      return;
    }

    const reviewData = {
      verdict: isApproving ? 'APPROVED' : 'REJECTED',
      comment: comment || undefined,
      qualityScore: qualityScore,
      evidenceScore: evidenceScore
    };

    createReview({ taskId: task.id, reviewData }, {
      onSuccess: () => {
        toast.success(isApproving ? 'Đã duyệt công việc' : 'Đã yêu cầu làm lại');
        onClose();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-surface/95 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-surface-container-low w-full max-w-4xl shadow-2xl border border-outline-variant/10 flex flex-col md:flex-row overflow-hidden transform animate-in slide-in-from-bottom-6 duration-700">
        
        {/* Left Pane: Task Evidence & Info */}
        <div className="w-full md:w-1/2 p-8 border-r border-outline-variant/10 overflow-y-auto max-h-[85vh] no-scrollbar bg-surface">
           {isLoadingDetails ? (
             <div className="space-y-8 animate-pulse">
                <div className="space-y-3">
                   <div className="h-2 w-20 bg-surface-container-highest"></div>
                   <div className="h-8 w-full bg-surface-container-highest"></div>
                   <div className="h-24 w-full bg-surface-container-highest"></div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                   <div className="aspect-square bg-surface-container-highest"></div>
                   <div className="aspect-square bg-surface-container-highest"></div>
                </div>
             </div>
           ) : (
             <>
                <div className="mb-12">
                    <h4 className="text-[0.625rem] text-on-surface-variant uppercase tracking-[0.25em] font-black mb-6 flex items-center gap-2">
                      <FileText size={14} className="text-primary" /> Thông tin bối cảnh
                    </h4>
                    <h2 className="text-2xl font-bold text-on-surface mb-4 leading-tight">{fullTask?.title}</h2>
                    <p className="text-sm text-on-surface-variant/80 leading-relaxed italic whitespace-pre-wrap font-inter border-l-2 border-primary/20 pl-4 py-2">
                      {fullTask?.description || 'Không có mô tả chi tiết cho công việc này.'}
                    </p>
                    <div className="mt-4 flex gap-4 text-[10px] text-on-surface-variant uppercase font-bold tracking-widest">
                       <span>Người làm: {fullTask?.assignee?.fullName}</span>
                       <span>•</span>
                       <span>Dự án: {fullTask?.project?.name}</span>
                    </div>
                </div>

                <div>
                    <h4 className="text-[0.625rem] text-on-surface-variant uppercase tracking-[0.25em] font-black mb-6 flex items-center gap-2">
                      <ImageIcon size={14} className="text-primary" /> Minh chứng nộp duyệt
                    </h4>
                    {fullTask?.evidences && fullTask.evidences.length > 0 ? (
                      <div className="grid grid-cols-2 gap-2">
                        {fullTask.evidences.map((ev, i) => (
                          <a key={i} href={ev.fileUrl} target="_blank" rel="noopener noreferrer" className="aspect-square bg-surface-container-highest overflow-hidden group border border-outline-variant/5">
                              <img 
                                src={ev.fileUrl} 
                                alt="evidence" 
                                className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" 
                              />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <div className="py-20 border border-dashed border-outline-variant/20 flex flex-col items-center justify-center text-center opacity-50">
                        <ImageIcon size={32} className="mb-4 text-on-surface-variant" />
                        <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest leading-relaxed">
                          Chưa có tệp minh chứng<br/>được tải lên
                        </p>
                      </div>
                    )}
                </div>
             </>
           )}
        </div>

        {/* Right Pane: Review Form */}
        <div className="w-full md:w-1/2 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-8 border-b border-outline-variant/5 bg-surface-container/50">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${isApproving ? 'bg-primary/10 text-primary' : 'bg-error/10 text-error'}`}>
                {isApproving ? <Check size={20} strokeWidth={3} /> : <XCircle size={20} strokeWidth={2} />}
              </div>
              <div>
                <h3 className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-on-surface leading-none">
                  {isApproving ? 'Chốt nghiệm thu' : 'Yêu cầu sửa đổi'}
                </h3>
                <p className="text-[9px] text-on-surface-variant uppercase tracking-widest mt-2">Dự án: {task.project?.name || '---'}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-surface-container-highest transition-all rounded-full">
              <X size={20} />
            </button>
          </div>

          {/* Form Content */}
          <div className="p-10 space-y-10 flex-1 overflow-y-auto no-scrollbar">
            {isApproving ? (
              <>
                <div className="space-y-8">
                  <div>
                    <p className="text-[0.5625rem] text-on-surface-variant uppercase tracking-[0.2em] font-black mb-4 flex justify-between items-center">
                      <span>1. Chất lượng Thi công (Quality)</span>
                      <span className="text-primary">{qualityScore}/5</span>
                    </p>
                    <div className="flex gap-2">
                      {[1,2,3,4,5].map(star => (
                        <button key={star} onClick={() => setQualityScore(star)} className={`transition-all duration-300 ${qualityScore >= star ? 'text-primary scale-110' : 'text-outline-variant/10 hover:text-outline-variant/30'}`}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill={qualityScore >= star ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-[0.5625rem] text-on-surface-variant uppercase tracking-[0.2em] font-black mb-4 flex justify-between items-center">
                      <span>2. Chất lượng Minh chứng (Evidence)</span>
                      <span className="text-primary">{evidenceScore}/5</span>
                    </p>
                    <div className="flex gap-2">
                      {[1,2,3,4,5].map(star => (
                        <button key={star} onClick={() => setEvidenceScore(star)} className={`transition-all duration-300 ${evidenceScore >= star ? 'text-primary scale-110' : 'text-outline-variant/10 hover:text-outline-variant/30'}`}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill={evidenceScore >= star ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                   <p className="text-[0.5625rem] text-on-surface-variant uppercase tracking-[0.2em] font-black mb-4">Ghi chú & Phản hồi</p>
                  <textarea
                    className="w-full bg-surface-container-high/40 border border-outline-variant/20 text-on-surface text-sm p-5 outline-none resize-none h-32 focus:border-primary/50 transition-all font-inter"
                    placeholder="Viết đánh giá của bạn về kết quả công việc này..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <p className="text-[0.5625rem] text-error uppercase tracking-[0.2em] font-black mb-4">Lý do từ chối / Yêu cầu sửa đổi *</p>
                <textarea
                  className="w-full bg-surface-container-high/40 border border-error/20 text-on-surface text-sm p-6 outline-none resize-none h-48 focus:border-error/50 transition-all font-inter leading-relaxed"
                  placeholder="Mô tả cụ thể những điểm chưa đạt để nhân sự có thể điều chỉnh chuẩn xác..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  autoFocus
                />
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-8 bg-surface-container/50 flex gap-4 border-t border-outline-variant/5">
            <button 
              onClick={handleSubmit} 
              disabled={isReviewing} 
              className={`flex-1 py-5 text-[0.625rem] font-black uppercase tracking-[0.3em] transition-all active:scale-95 disabled:opacity-40 shadow-xl ${isApproving ? 'bg-primary text-on-primary hover:bg-primary-dim shadow-primary/20' : 'bg-error text-on-error hover:opacity-90 shadow-error/20'}`}
            >
              {isReviewing ? 'Đang xác thực...' : (isApproving ? 'Xác nhận Đạt' : 'Gửi yêu cầu sửa')}
            </button>
            <button onClick={onClose} className="px-10 text-on-surface-variant text-[0.625rem] font-black uppercase tracking-[0.3em] py-5 hover:bg-surface-container transition-all">
              Bỏ qua
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
