import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, UserMinus, UserPlus, Users } from 'lucide-react';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import EmptyState from '../../../components/ui/EmptyState';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { SkeletonText } from '../../../components/ui/Skeleton';
import { PROJECT_ROLE_LABELS } from '../../../lib/constants';
import { fetchUsers } from '../../users/api/userApi';
import { addProjectMember, removeProjectMember, updateMemberRole } from '../api/projectApi';

const ROLE_ORDER = ['LEAD', 'DEPUTY', 'SUPERVISOR', 'DESIGNER', 'WORKER'];
const ROLE_OPTIONS = ROLE_ORDER.map((role) => ({ value: role, label: PROJECT_ROLE_LABELS[role] }));

// Panel thành viên dự án: đổi vai trò, gỡ, thêm người.
export default function ProjectMembersModal({ isOpen, onClose, project }) {
  return (
    <Drawer open={isOpen} onClose={onClose} title="Thành viên dự án" description={project?.name} size="lg">
      {isOpen && project && <MembersBody project={project} />}
    </Drawer>
  );
}

function MembersBody({ project }) {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('WORKER');

  const usersQuery = useQuery({ queryKey: ['users', { limit: 100 }], queryFn: () => fetchUsers({ limit: 100 }) });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['projects', String(project.id)] });
  const addMember = useMutation({
    mutationFn: ({ userId, roleInProject }) => addProjectMember(project.id, userId, roleInProject),
    onSuccess: refresh,
  });
  const removeMember = useMutation({ mutationFn: (userId) => removeProjectMember(project.id, userId), onSuccess: refresh });
  const updateRole = useMutation({
    mutationFn: ({ userId, roleInProject }) => updateMemberRole(project.id, userId, roleInProject),
    onSuccess: refresh,
  });

  const members = [...(project.members ?? [])]
    .filter((m) => m.user)
    .sort((a, b) => ROLE_ORDER.indexOf(a.roleInProject) - ROLE_ORDER.indexOf(b.roleInProject));
  const memberIds = new Set(members.map((m) => m.userId));

  const keyword = searchTerm.trim().toLowerCase();
  const available = (usersQuery.data?.users ?? []).filter(
    (u) =>
      !memberIds.has(u.id) &&
      (!keyword ||
        u.fullName.toLowerCase().includes(keyword) ||
        u.email.toLowerCase().includes(keyword) ||
        (u.position ?? '').toLowerCase().includes(keyword)),
  );

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h3 className="mb-2 text-sm font-semibold text-text">
          Đang tham gia <span className="font-normal text-text-secondary tabular-nums">({members.length})</span>
        </h3>
        {members.length === 0 ? (
          <EmptyState icon={Users} title="Dự án chưa có thành viên" description="Thêm trưởng dự án và đội thi công ở phần dưới." />
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-2">
                <Avatar name={m.user.fullName} src={m.user.avatarUrl} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text">{m.user.fullName}</p>
                  <p className="truncate text-xs text-text-secondary">{m.user.position || m.user.email}</p>
                </div>
                <Select
                  aria-label={`Vai trò của ${m.user.fullName}`}
                  className="w-40"
                  options={ROLE_OPTIONS}
                  value={m.roleInProject}
                  disabled={updateRole.isPending}
                  onChange={(e) => updateRole.mutate({ userId: m.userId, roleInProject: e.target.value })}
                />
                <Button
                  variant="ghost"
                  icon={UserMinus}
                  aria-label={`Gỡ ${m.user.fullName} khỏi dự án`}
                  title="Gỡ khỏi dự án"
                  disabled={removeMember.isPending}
                  onClick={() => removeMember.mutate(m.userId)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-text">Thêm thành viên</h3>
        <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Tìm nhân sự"
            icon={Search}
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tên, email hoặc chức danh…"
          />
          <Select label="Vai trò khi thêm" options={ROLE_OPTIONS} value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} />
        </div>
        {usersQuery.isLoading ? (
          <SkeletonText lines={4} />
        ) : available.length === 0 ? (
          <p className="py-4 text-sm text-text-secondary">Không còn nhân sự nào khớp từ khoá, hoặc tất cả đã ở trong dự án.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {available.map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-2">
                <Avatar name={u.fullName} src={u.avatarUrl} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-text">{u.fullName}</p>
                  <p className="truncate text-xs text-text-secondary">{u.position || u.email}</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={UserPlus}
                  disabled={addMember.isPending}
                  onClick={() => addMember.mutate({ userId: u.id, roleInProject: selectedRole })}
                >
                  Thêm làm {PROJECT_ROLE_LABELS[selectedRole].toLowerCase()}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
