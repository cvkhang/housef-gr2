import { useState } from 'react';
import toast from 'react-hot-toast';
import { ImageOff } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import EmptyState from '../../../components/ui/EmptyState';
import Skeleton from '../../../components/ui/Skeleton';
import Textarea from '../../../components/ui/Textarea';
import { useCreateReview, useTaskDetails } from '../hooks/useTasks';

// Chấm điểm 1–5 bằng nhóm nút radio (bấm được trên điện thoại).
function ScoreInput({ label, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-text">
        {label} <span className="font-normal text-text-secondary tabular-nums">({value}/5)</span>
      </legend>
      <div role="radiogroup" className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} điểm`}
            onClick={() => onChange(n)}
            className={`size-11 rounded-md border text-sm font-medium tabular-nums md:size-9 ${
              n <= value ? 'border-brand bg-brand-soft text-brand-text' : 'border-border-strong text-text-secondary hover:bg-subtle'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Duyệt minh chứng: targetStatus "DONE" là đạt (chấm điểm), "IN_PROGRESS" là yêu cầu làm lại (bắt buộc ghi lý do).
 */
export default function TaskReviewDrawer({ isOpen, onClose, task, targetStatus }) {
  const approving = targetStatus === 'DONE';
  return (
    <Drawer
      open={isOpen && Boolean(task)}
      onClose={onClose}
      size="lg"
      title={approving ? 'Duyệt hoàn thành' : 'Yêu cầu làm lại'}
      description={task?.title}
    >
      {isOpen && task && <ReviewBody task={task} approving={approving} onDone={onClose} />}
    </Drawer>
  );
}

function ReviewBody({ task, approving, onDone }) {
  const { data: fullTask, isLoading } = useTaskDetails(task.id);
  const { mutate: createReview, isPending } = useCreateReview();
  const [qualityScore, setQualityScore] = useState(5);
  const [evidenceScore, setEvidenceScore] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (!approving && !comment.trim()) {
      setError('Ghi rõ điểm chưa đạt để người làm sửa đúng chỗ');
      return;
    }
    createReview(
      {
        taskId: task.id,
        reviewData: { verdict: approving ? 'APPROVED' : 'REJECTED', comment: comment || undefined, qualityScore, evidenceScore },
      },
      {
        onSuccess: () => {
          toast.success(approving ? 'Đã duyệt công việc' : 'Đã yêu cầu làm lại');
          onDone();
        },
      },
    );
  };

  const allEvidence = fullTask?.evidences ?? [];
  const evidences = task.warrantyRequestId
    ? allEvidence.filter(({ submissionRound }) => submissionRound === task.rejectionCount + 1)
    : allEvidence;

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h3 className="mb-1 text-sm font-semibold text-text">Minh chứng đã gửi</h3>
        <p className="mb-3 text-sm text-text-secondary">
          {fullTask?.assignee?.fullName ?? 'Người làm'} · {fullTask?.project?.name}
        </p>
        {isLoading ? (
          <div className="grid grid-cols-3 gap-2">
            <Skeleton className="aspect-square" />
            <Skeleton className="aspect-square" />
            <Skeleton className="aspect-square" />
          </div>
        ) : evidences.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {evidences.map((ev) => (
              <a key={ev.id} href={ev.fileUrl} target="_blank" rel="noopener noreferrer" className="min-w-0 overflow-hidden rounded-md border border-border">
                <img src={ev.fileUrl} alt={`Minh chứng ${ev.id}`} className="aspect-square w-full object-cover" />
              </a>
            ))}
          </div>
        ) : (
          <EmptyState icon={ImageOff} title="Chưa có ảnh minh chứng" description="Người làm chưa tải ảnh nào cho công việc này." />
        )}
      </section>

      <section className="flex flex-col gap-4 border-t border-border pt-6">
        {approving && (
          <>
            <ScoreInput label="Chất lượng thi công" value={qualityScore} onChange={setQualityScore} />
            <ScoreInput label="Chất lượng minh chứng" value={evidenceScore} onChange={setEvidenceScore} />
          </>
        )}
        <Textarea
          label={approving ? 'Nhận xét' : 'Lý do yêu cầu làm lại'}
          required={!approving}
          error={error}
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            setError('');
          }}
          placeholder={approving ? 'Ví dụ: Lắp đúng bản vẽ, mối nối gọn…' : 'Ví dụ: Cánh tủ trên lệch 3 mm, cần cân lại bản lề…'}
        />
        <div className="flex justify-end">
          <Button variant={approving ? 'primary' : 'danger'} loading={isPending} onClick={submit}>
            {approving ? 'Duyệt hoàn thành' : 'Gửi yêu cầu làm lại'}
          </Button>
        </div>
      </section>
    </div>
  );
}
