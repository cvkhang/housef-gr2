import { useState, useMemo } from 'react';
import { X, Search, UserPlus, UserMinus, Shield, ChevronDown } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addProjectMember, removeProjectMember, updateMemberRole } from '../api/projectApi';
import { fetchUsers } from '../../users/api/userApi';
import Skeleton from '../../../components/ui/Skeleton';
import { PROJECT_ROLE_LABELS } from '../../../lib/constants';

const ROLE_ORDER = ['LEAD', 'DEPUTY', 'SUPERVISOR', 'DESIGNER', 'WORKER'];

const ROLE_COLORS = {
  LEAD: 'text-warning',
  DEPUTY: 'text-primary',
  SUPERVISOR: 'text-success',
  DESIGNER: 'text-violet',
  WORKER: 'text-on-surface-variant',
};

export default function ProjectMembersModal({ isOpen, onClose, project }) {
  if (!isOpen || !project) return null;

  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('WORKER');

  // Fetch all users
  const { data: users, isLoading: isLoadingUsers } = useQuery({
    queryKey: ['users'],
    queryFn: () => fetchUsers({ limit: 100 }),
  });

  const addMemberMutation = useMutation({
    mutationFn: ({ userId, roleInProject }) => addProjectMember(project.id, userId, roleInProject),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', String(project.id)] });
    }
  });

  const removeMemberMutation = useMutation({
    mutationFn: (userId) => removeProjectMember(project.id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', String(project.id)] });
    }
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, roleInProject }) => updateMemberRole(project.id, userId, roleInProject),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', String(project.id)] });
    }
  });

  const allUsers = users?.users || [];
  const projectMembers = project.members || [];
  const memberUserIds = new Set(projectMembers.map(m => m.userId));

  // Sắp xếp members theo thứ tự role
  const sortedMembers = useMemo(() => {
    return [...projectMembers].sort((a, b) => {
      return ROLE_ORDER.indexOf(a.roleInProject) - ROLE_ORDER.indexOf(b.roleInProject);
    });
  }, [projectMembers]);

  // Filter người dùng chưa tham gia dự án
  const availableUsers = useMemo(() => {
    return allUsers.filter(u => {
      if (memberUserIds.has(u.id)) return false;
      if (searchTerm && 
          !u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) && 
          !u.email.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !(u.position || '').toLowerCase().includes(searchTerm.toLowerCase())
      ) return false;
      return true;
    });
  }, [allUsers, memberUserIds, searchTerm]);

  const handleAddMember = (userId) => {
    addMemberMutation.mutate({ userId, roleInProject: selectedRole });
  };

  const handleChangeRole = (userId, newRole) => {
    updateRoleMutation.mutate({ userId, roleInProject: newRole });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/85 backdrop-blur-md">
      <div className="bg-surface-container-low w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl relative animate-in zoom-in-95 duration-300">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-50 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
        >
          <X size={24} />
        </button>

        <div className="p-8 pb-6 border-b border-outline-variant/10">
           <h2 className="text-2xl font-bold tracking-tight text-on-surface">Thành viên Dự án</h2>
           <p className="text-on-surface-variant text-sm mt-1">Quản lý vai trò và thành viên tham gia dự án.</p>
        </div>

        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Cột trái: Thành viên hiện tại */}
          <div className="w-full md:w-1/2 p-8 overflow-y-auto no-scrollbar border-r border-outline-variant/5">
            <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-6">
              Đang tham gia ({sortedMembers.length})
            </h3>
            
            <div className="space-y-3">
              {sortedMembers.map(member => {
                const user = member.user;
                if (!user) return null;
                const isLead = member.roleInProject === 'LEAD';
                
                return (
                  <div key={member.id} className="flex flex-col p-3 bg-surface-container border border-outline-variant/10 group">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-surface-container-high overflow-hidden grayscale shrink-0">
                        <img 
                          alt={user.fullName} 
                          className="w-full h-full object-cover" 
                          src={user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'U')}&background=c89f59&color=000`} 
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-on-surface text-sm truncate flex items-center gap-2">
                          {user.fullName}
                          {isLead && <Shield size={12} className="text-warning shrink-0" />}
                        </p>
                        <p className="text-[10px] text-on-surface-variant truncate">
                          {user.position || user.email}
                        </p>
                      </div>
                      
                      {/* Role selector */}
                      <div className="relative shrink-0">
                        <select
                          value={member.roleInProject}
                          onChange={(e) => handleChangeRole(member.userId, e.target.value)}
                          disabled={updateRoleMutation.isPending}
                          className={`appearance-none bg-transparent text-[10px] font-bold uppercase tracking-wider pr-5 pl-1 py-1 cursor-pointer outline-none border-none ${ROLE_COLORS[member.roleInProject] || 'text-on-surface-variant'}`}
                        >
                          {ROLE_ORDER.map(role => (
                            <option key={role} value={role}>{PROJECT_ROLE_LABELS[role]}</option>
                          ))}
                        </select>
                        <ChevronDown size={10} className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
                      </div>

                      {/* Remove button */}
                      <button 
                        onClick={() => removeMemberMutation.mutate(member.userId)}
                        disabled={removeMemberMutation.isPending}
                        className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors shrink-0 disabled:opacity-50 flex items-center justify-center opacity-100 sm:opacity-0 group-hover:opacity-100 cursor-pointer"
                        title="Xoá thành viên"
                      >
                        <UserMinus size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cột phải: Thêm thành viên */}
          <div className="w-full md:w-1/2 p-8 overflow-y-auto no-scrollbar bg-surface-container-lowest">
            <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-4">Thêm thành viên</h3>
            
            {/* Role khi thêm */}
            <div className="mb-4">
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2 block">Vai trò</label>
              <div className="relative">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full appearance-none bg-surface-container border border-outline-variant/20 text-sm text-on-surface px-4 py-3 pr-10 focus:outline-none focus:border-primary transition-colors cursor-pointer"
                >
                  {ROLE_ORDER.map(role => (
                    <option key={role} value={role}>{PROJECT_ROLE_LABELS[role]}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
              </div>
            </div>

            {/* Search */}
            <div className="relative mb-6">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-on-surface-variant" />
              </div>
              <input
                type="text"
                placeholder="Tìm kiếm nhân sự..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-surface-container border border-outline-variant/20 text-sm text-on-surface focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div className="space-y-3">
              {isLoadingUsers ? (
                Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
              ) : availableUsers.length === 0 ? (
                <p className="text-sm text-on-surface-variant text-center py-4">Không tìm thấy hoặc tất cả đều đã ở trong dự án.</p>
              ) : (
                availableUsers.map(user => (
                  <div key={user.id} className="flex items-center justify-between p-3 bg-surface-container border border-outline-variant/10 hover:border-primary/50 transition-colors group">
                    <div className="flex items-center space-x-3 w-full pr-2">
                      <div className="w-10 h-10 bg-surface-container-high overflow-hidden grayscale shrink-0">
                        <img alt={user.fullName} className="w-full h-full object-cover" src={user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'U')}&background=c89f59&color=000`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-on-surface text-sm truncate">{user.fullName}</p>
                        <p className="text-[10px] text-on-surface-variant uppercase tracking-widest truncate">
                          {user.position || user.role}
                        </p>
                      </div>
                      <button 
                         onClick={() => handleAddMember(user.id)}
                         disabled={addMemberMutation.isPending}
                         className="p-2 text-primary hover:bg-primary/10 transition-colors shrink-0 disabled:opacity-50 flex items-center justify-center opacity-100 sm:opacity-0 group-hover:opacity-100 cursor-pointer"
                         title={`Thêm vào dự án (${PROJECT_ROLE_LABELS[selectedRole]})`}
                      >
                        <UserPlus size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
