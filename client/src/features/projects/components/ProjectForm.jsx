import { useEffect, useState } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { createProject, updateProject } from '../api/projectApi';
import { PROJECT_TYPE_LABELS, BRANCH_LABELS } from '../../../lib/constants';

export default function ProjectForm({ isOpen, onClose, project = null }) {
  if (!isOpen) return null;

  const queryClient = useQueryClient();
  const isEditMode = !!project;
  
  const [formData, setFormData] = useState({
    name: '',
    branch: '',
    description: '',
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    address: '',
    projectType: 'OTHER',
    budget: '',
    actualCost: '',
    notes: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        branch: project.branch || '',
        description: project.description || '',
        clientName: project.clientName || '',
        clientPhone: project.clientPhone || '',
        clientEmail: project.clientEmail || '',
        address: project.address || '',
        projectType: project.projectType || 'OTHER',
        budget: project.budget || '',
        actualCost: project.actualCost || '',
        notes: project.notes || '',
        startDate: project.startDate || '',
        endDate: project.endDate || '',
      });
    } else {
      setFormData({
        name: '', branch: '', description: '', clientName: '', clientPhone: '',
        clientEmail: '', address: '', projectType: 'OTHER', budget: '', actualCost: '',
        notes: '', startDate: '', endDate: '',
      });
    }
  }, [project, isOpen]);

  const mutation = useMutation({
    mutationFn: (payload) => isEditMode ? updateProject(project.id, payload) : createProject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      onClose();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...formData };
    Object.keys(payload).forEach(key => {
      if (payload[key] === '') payload[key] = undefined;
    });
    mutation.mutate(payload);
  };

  const update = (field, value) => setFormData({ ...formData, [field]: value });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/85 backdrop-blur-md">
      <div className="bg-surface-container-low w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-50 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
        >
          <X size={24} />
        </button>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-on-surface">{isEditMode ? 'Cập nhật Dự án' : 'Tạo Dự án Mới'}</h2>
            <p className="text-on-surface-variant text-sm mt-1">{isEditMode ? 'Chỉnh sửa thông tin dự án hiện tại.' : 'Khởi tạo một dự án thi công mới vào hệ thống.'}</p>
          </div>

          {/* Thông tin Dự án */}
          <div className="space-y-5">
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] border-b border-outline-variant/10 pb-2">Thông tin Dự án</p>
            
            <div className="space-y-2">
              <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Tên Dự án *</label>
              <input 
                required
                value={formData.name}
                onChange={e => update('name', e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                placeholder="VD: Biệt thự Thảo Điền"
              />
            </div>

            {/* Chi nhánh */}
            <div className="space-y-2">
              <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">
                Chi nhánh Quản lý *
              </label>
              <div className="relative">
                <select
                  required
                  value={formData.branch}
                  onChange={e => update('branch', e.target.value)}
                  className="w-full appearance-none bg-surface-container border border-outline-variant/20 p-4 pr-10 text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                >
                  <option value="" disabled>-- Chọn chi nhánh --</option>
                  {Object.entries(BRANCH_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Mô tả chi tiết</label>
              <textarea 
                value={formData.description}
                onChange={e => update('description', e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface h-24 resize-none focus:outline-none focus:border-primary transition-colors"
                placeholder="Phạm vi thi công, yêu cầu đặc biệt..."
              />
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Loại Dự án</label>
                <div className="relative">
                  <select
                    value={formData.projectType}
                    onChange={e => update('projectType', e.target.value)}
                    className="w-full appearance-none bg-surface-container border border-outline-variant/20 p-4 pr-10 text-on-surface focus:outline-none focus:border-primary cursor-pointer"
                  >
                    {Object.entries(PROJECT_TYPE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Ngân sách (VNĐ)</label>
                <input 
                  type="number"
                  value={formData.budget}
                  onChange={e => update('budget', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                  placeholder="VD: 1500000000"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-5">
              {isEditMode && (
                <div className="space-y-2">
                  <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest text-primary">Chi phí thực tế (VNĐ)</label>
                  <input 
                    type="number"
                    value={formData.actualCost}
                    onChange={e => update('actualCost', e.target.value)}
                    className="w-full bg-surface-container border border-primary/40 focus:border-primary p-4 text-on-surface focus:outline-none transition-colors"
                    placeholder="Nhập chi phí đã dùng..."
                  />
                </div>
              )}
              <div className="space-y-2 col-span-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Địa chỉ Thi công</label>
                <input 
                  value={formData.address}
                  onChange={e => update('address', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                  placeholder="VD: 123 Đường Xuân Thủy, P. Thảo Điền, TP.HCM"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Ngày Bắt đầu</label>
                <input 
                  type="date"
                  value={formData.startDate}
                  onChange={e => update('startDate', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Ngày Kết thúc (Dự kiến)</label>
                <input 
                  type="date"
                  value={formData.endDate}
                  onChange={e => update('endDate', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          {/* Thông tin Khách hàng */}
          <div className="space-y-5">
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] border-b border-outline-variant/10 pb-2">Khách hàng</p>
            
            <div className="space-y-2">
              <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Tên Khách hàng</label>
              <input 
                value={formData.clientName}
                onChange={e => update('clientName', e.target.value)}
                className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                placeholder="VD: Anh Nguyễn Hoàng"
              />
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Số điện thoại</label>
                <input 
                  value={formData.clientPhone}
                  onChange={e => update('clientPhone', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                  placeholder="VD: 0912345678"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Email</label>
                <input 
                  type="email"
                  value={formData.clientEmail}
                  onChange={e => update('clientEmail', e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                  placeholder="VD: email@example.com"
                />
              </div>
            </div>
          </div>

          {/* Ghi chú */}
          <div className="space-y-5">
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] border-b border-outline-variant/10 pb-2">Ghi chú Nội bộ</p>
            <textarea 
              value={formData.notes}
              onChange={e => update('notes', e.target.value)}
              className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface h-24 resize-none focus:outline-none focus:border-primary transition-colors"
              placeholder="Lưu ý đặc biệt, yêu cầu riêng từ khách hàng..."
            />
          </div>

          <div className="pt-6">
            <button 
              type="submit" 
              disabled={mutation.isPending}
              className="w-full bg-primary text-on-primary py-4 font-bold uppercase tracking-widest text-xs hover:bg-primary-dim transition-colors disabled:opacity-50 cursor-pointer"
            >
              {mutation.isPending ? 'Đang xử lý...' : (isEditMode ? 'Lưu cập nhật' : 'Xác nhận tạo')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
