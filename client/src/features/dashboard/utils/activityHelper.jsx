import { ACTIVITY_ACTION_LABELS, ENTITY_TYPE_LABELS, TASK_STATUS_LABELS, PROJECT_STATUS_LABELS } from '../../../lib/constants';

export function buildActivitySentence(activity) {
  if (!activity) return '';

  const entityLabel = ENTITY_TYPE_LABELS[activity.entityType]?.toLowerCase() || activity.entityType?.toLowerCase();
  const name = activity.details?.name || activity.details?.title || activity.details?.project_name || activity.details?.task_name;
  
  // Format from/to for STATUS_CHANGE
  const formatStatus = (status, type) => {
    if (type === 'TASK') return TASK_STATUS_LABELS[status] || status;
    if (type === 'PROJECT') return PROJECT_STATUS_LABELS[status] || status;
    return status;
  };

  const from = formatStatus(activity.details?.from || activity.details?.tu, activity.entityType);
  const to = formatStatus(activity.details?.to || activity.details?.sang, activity.entityType);

  switch (activity.action) {
    case 'CREATE':
      return name
        ? <>đã tạo {entityLabel} <strong className="text-on-surface">"{name}"</strong></>
        : <>đã tạo {entityLabel} mới</>;

    case 'UPDATE':
      return name
        ? <>đã cập nhật {entityLabel} <strong className="text-on-surface">"{name}"</strong></>
        : <>đã cập nhật {entityLabel} #{activity.entityId}</>;

    case 'DELETE':
      return name
        ? <>đã xóa {entityLabel} <strong className="text-on-surface">"{name}"</strong></>
        : <>đã xóa {entityLabel} #{activity.entityId}</>;

    case 'STATUS_CHANGE':
      return from && to
        ? <>đổi trạng thái {entityLabel} từ <span className="font-bold text-warning/80">{from}</span> → <span className="font-bold text-primary">{to}</span></>
        : <>đổi trạng thái {entityLabel}</>;

    case 'UPLOAD':
      return <>đã tải lên minh chứng hiện trường cho {entityLabel} <strong className="text-on-surface">#{activity.entityId}</strong></>;

    case 'REVIEW': {
      const verdict = activity.details?.verdict;
      return (
        <>
          {verdict === 'APPROVED' ? (
            <span>đã <strong className="text-success">DUYỆT</strong> {entityLabel} <strong className="text-on-surface">"{name || activity.entityId}"</strong></span>
          ) : verdict === 'REJECTED' ? (
            <span>đã <strong className="text-danger">TỪ CHỐI</strong> {entityLabel} <strong className="text-on-surface">"{name || activity.entityId}"</strong></span>
          ) : (
            <span>đã nghiệm thu {entityLabel}</span>
          )}
        </>
      );
    }

    case 'COMMENT':
      return <>đã bình luận vào {entityLabel} <strong className="text-on-surface">"{name || activity.entityId}"</strong></>;

    default: {
      const actionLabel = ACTIVITY_ACTION_LABELS[activity.action] || activity.action?.toLowerCase().replace('_', ' ');
      return <>{actionLabel} {entityLabel} #{activity.entityId}</>;
    }
  }
}
