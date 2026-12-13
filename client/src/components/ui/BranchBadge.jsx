import { BRANCH_LABELS } from '../../lib/constants';
import Badge from './Badge';

// Chi nhánh là thông tin phân loại, không phải trạng thái: dùng nhãn xám.
export default function BranchBadge({ branch, className = '' }) {
  if (!branch) return null;
  return <Badge className={className}>{BRANCH_LABELS[branch] ?? branch}</Badge>;
}
