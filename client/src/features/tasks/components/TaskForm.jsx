import { useState } from 'react';
import { X, Upload, File } from 'lucide-react';
import { useQueryClient, useMutation, useQuery } from '@tanstack/react-query';
import apiClient from '../../../lib/apiClient';
import { fetchProjects } from '../../projects/api/projectApi';

// Chỉ mount nội dung khi mở: hook luôn được gọi theo cùng thứ tự và state tự reset mỗi lần mở.
export default function TaskForm(props) {
  if (!props.isOpen) return null;
  return <TaskFormContent {...props} />;
}

function TaskFormContent({ onClose, projectId: initialProjectId }) {

  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    dueDate: '',
  });
  
  // We'll store an array of File objects here
  const [evidenceFiles, setEvidenceFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [projectId, setProjectId] = useState(initialProjectId || '');
  
  const { data: projectsRes } = useQuery({
    queryKey: ['projects', { limit: 100 }],
    queryFn: () => fetchProjects({ limit: 100 }),
    enabled: !initialProjectId,
  });
  
  const projects = projectsRes?.projects || [];

  const createTaskMutation = useMutation({
    mutationFn: async (taskPayload) => {
      if (!projectId) throw new Error('Vui lòng chọn dự án');
      const res = await apiClient.post(`/projects/${projectId}/tasks`, taskPayload);
      return res.data.data;
    },
    onSuccess: (newTask) => {
      // If we have files, upload them
      if (evidenceFiles.length > 0) {
        uploadEvidencesMutation.mutate({ taskId: newTask.id, files: evidenceFiles });
      } else {
        queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
        queryClient.invalidateQueries({ queryKey: ['tasks'] });
        onClose();
      }
    }
  });

  const uploadEvidencesMutation = useMutation({
    mutationFn: async ({ taskId, files }) => {
      const formData = new FormData();
      // append all files
      files.forEach((file) => {
        formData.append('files', file);
      });
      const res = await apiClient.post(`/tasks/${taskId}/evidences`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      onClose();
    }
  });

  const handleFileChange = (e) => {
    if (e.target.files) {
      setEvidenceFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!projectId) {
      alert("Vui lòng chọn Dự án cho công việc này.");
      return;
    }
    setIsLoading(true);
    // Ô ngày để trống thì không gửi, server chỉ nhận ngày dạng ISO.
    createTaskMutation.mutate({ ...formData, dueDate: formData.dueDate || undefined }, {
      onSettled: () => setIsLoading(false)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/85 backdrop-blur-md">
      <div className="bg-surface-container-low w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl relative">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-50 text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <X size={24} />
        </button>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div>
             <h2 className="text-2xl font-bold tracking-tight text-on-surface">Tạo Công việc mới</h2>
             <p className="text-on-surface-variant text-sm mt-1">Điền thông tin bên dưới để giao việc cho đội ngũ.</p>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Tên Công việc *</label>
              <input 
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary transition-colors"
                placeholder="VD: Lắp đặt hệ thống điện..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Mô tả</label>
              <textarea 
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface h-32 resize-none focus:outline-none focus:border-primary transition-colors"
                placeholder="Nhập mô tả chi tiết yêu cầu công việc..."
              />
            </div>
            
            {!initialProjectId && (
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Thuộc Dự án *</label>
                <select 
                  required
                  value={projectId}
                  onChange={e => setProjectId(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary appearance-none cursor-pointer"
                >
                  <option value="" disabled>-- Chọn dự án --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Độ ưu tiên</label>
                <select 
                  value={formData.priority}
                  onChange={e => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary appearance-none cursor-pointer"
                >
                  <option value="LOW">Thấp</option>
                  <option value="MEDIUM">Trung bình</option>
                  <option value="HIGH">Cao</option>
                  <option value="URGENT">Khẩn cấp</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Hạn chót</label>
                <input 
                  type="date"
                  value={formData.dueDate}
                  onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full bg-surface-container border border-outline-variant/20 p-4 text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* Multiple File Upload Section */}
            <div className="space-y-2">
              <label className="text-[0.625rem] font-bold text-on-surface-variant uppercase tracking-widest">Tài liệu / Bằng chứng (Nhiều tệp)</label>
              <div className="border-2 border-dashed border-outline-variant/20 p-6 flex flex-col items-center justify-center relative hover:bg-surface-container-highest transition-colors cursor-pointer group">
                <input 
                  type="file" 
                  multiple 
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload size={24} className="text-on-surface-variant mb-2 group-hover:text-primary transition-colors" />
                <span className="text-sm font-bold text-on-surface">Nhấp chọn hoặc Kéo thả tệp tin</span>
                <span className="text-xs text-on-surface-variant mt-1">Đã chọn {evidenceFiles.length} tệp</span>
              </div>
              
              {evidenceFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  {evidenceFiles.map((file, i) => (
                    <div key={i} className="flex items-center space-x-2 text-xs text-on-surface-variant bg-surface-container-highest p-2 border border-outline-variant/10">
                      <File size={14} className="text-primary" />
                      <span className="truncate flex-1">{file.name}</span>
                      <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-6">
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-primary text-on-primary py-4 font-bold uppercase tracking-widest text-xs hover:bg-primary-dim transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Đang xử lý...' : 'Tạo mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
