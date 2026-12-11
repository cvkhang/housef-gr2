import { useState } from 'react';
import { X, Camera, Upload, Trash2, Image as ImageIcon, File } from 'lucide-react';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import imageCompression from 'browser-image-compression';
import apiClient from '../../../lib/apiClient';

// Chỉ mount nội dung khi mở: hook luôn được gọi theo cùng thứ tự và state tự reset mỗi lần mở.
export default function EvidenceUploadModal(props) {
  if (!props.isOpen) return null;
  return <EvidenceUploadModalContent {...props} />;
}

function EvidenceUploadModalContent({ onClose, taskId }) {

  const queryClient = useQueryClient();
  const [evidenceFiles, setEvidenceFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isCompressing, setIsCompressing] = useState(false);

  const updateTaskStatusMutation = useMutation({
    mutationFn: async (status) => {
      const { data } = await apiClient.patch(`/tasks/${taskId}/status`, { status });
      return data.data;
    }
  });

  const uploadEvidencesMutation = useMutation({
    mutationFn: async (files) => {
      const formData = new FormData();
      files.forEach((file) => formData.append('files', file));
      
      const res = await apiClient.post(`/tasks/${taskId}/evidences`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        }
      });
      return res.data.data;
    },
    onSuccess: async () => {
      // Auto-update task status to PENDING_REVIEW after uploading evidence
      await updateTaskStatusMutation.mutateAsync('PENDING_REVIEW');
      
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId] });
      onClose();
    }
  });

  const handleFileChange = async (e) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setIsCompressing(true);
    const files = Array.from(e.target.files);
    const newProcessedFiles = [];
    const newPreviews = [];

    const options = {
      maxSizeMB: 2,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    };

    for (const file of files) {
      if (file.type.startsWith('image/')) {
        try {
          const compressedFile = await imageCompression(file, options);
          newProcessedFiles.push(compressedFile);
          newPreviews.push({ name: file.name, url: URL.createObjectURL(compressedFile), isImage: true });
        } catch (error) {
          console.error('Lỗi nén ảnh:', error);
          newProcessedFiles.push(file); // fallback to original
          newPreviews.push({ name: file.name, url: URL.createObjectURL(file), isImage: true });
        }
      } else {
        newProcessedFiles.push(file);
        newPreviews.push({ name: file.name, url: null, isImage: false });
      }
    }

    setEvidenceFiles((prev) => [...prev, ...newProcessedFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);
    setIsCompressing(false);
  };

  const removeFile = (indexToRemove) => {
    setEvidenceFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
    setPreviews((prev) => {
      const updated = prev.filter((_, i) => i !== indexToRemove);
      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (evidenceFiles.length === 0) return;
    uploadEvidencesMutation.mutate(evidenceFiles);
  };

  const handleClose = () => {
    if (uploadEvidencesMutation.isPending) return;
    // Revoke object URLs to avoid memory leaks
    previews.forEach(p => p.url && URL.revokeObjectURL(p.url));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-0 md:p-4 bg-surface/85 backdrop-blur-md">
      <div className="bg-surface-container-low w-full md:max-w-xl max-h-[90vh] flex flex-col shadow-2xl relative animate-in slide-in-from-bottom-5 md:slide-in-from-bottom-0 md:zoom-in-95 duration-300">
        <button 
          onClick={handleClose}
          disabled={uploadEvidencesMutation.isPending}
          className="absolute top-5 right-5 z-20 text-on-surface-variant hover:text-on-surface transition-colors disabled:opacity-50"
        >
          <X size={24} />
        </button>

        <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-hidden">
          <div className="p-6 pb-4 border-b border-outline-variant/10">
             <h2 className="text-xl font-bold tracking-tight text-on-surface">Báo cáo Hoàn thành</h2>
             <p className="text-on-surface-variant text-sm mt-1">Chụp ảnh hiện trường hoặc tải lên bằng chứng.</p>
          </div>

          <div className="p-6 overflow-y-auto w-full no-scrollbar flex-1 space-y-6">
            
            {/* Upload Area */}
            <div className="grid grid-cols-2 gap-4">
              <div className="border-2 border-dashed border-outline-variant/20 p-6 flex flex-col items-center justify-center relative hover:bg-surface-container-highest transition-colors cursor-pointer group aspect-square">
                <input 
                  type="file" 
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  multiple
                  disabled={uploadEvidencesMutation.isPending || isCompressing}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full disabled:cursor-not-allowed"
                />
                <Camera size={32} className="text-on-surface-variant mb-3 group-hover:text-primary transition-colors" />
                <span className="text-sm font-bold text-on-surface text-center">Mở máy ảnh</span>
              </div>
              
              <div className="border-2 border-dashed border-outline-variant/20 p-6 flex flex-col items-center justify-center relative hover:bg-surface-container-highest transition-colors cursor-pointer group aspect-square">
                <input 
                  type="file" 
                  multiple 
                  onChange={handleFileChange}
                  disabled={uploadEvidencesMutation.isPending || isCompressing}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full disabled:cursor-not-allowed"
                />
                <Upload size={32} className="text-on-surface-variant mb-3 group-hover:text-primary transition-colors" />
                <span className="text-sm font-bold text-on-surface text-center">Tải lên tệp</span>
              </div>
            </div>

            {/* Previews */}
            {previews.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-outline-variant/10">
                <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center justify-between">
                  Tệp đính kèm ({previews.length})
                  {isCompressing && <span className="text-primary italic normal-case text-[0.6875rem]">Đang xử lý ảnh...</span>}
                </h3>
                <div className="space-y-2 max-h-60 pr-2">
                  {previews.map((preview, i) => (
                    <div key={i} className="flex items-center p-3 bg-surface-container-highest border border-outline-variant/5 group">
                      {preview.isImage && preview.url ? (
                        <img src={preview.url} alt="preview" className="w-12 h-12 object-cover mr-4" />
                      ) : (
                        <div className="w-12 h-12 flex items-center justify-center bg-surface-container mr-4">
                          <File size={20} className="text-on-surface-variant" />
                        </div>
                      )}
                      
                      <div className="flex-1 truncate mr-4">
                        <p className="text-sm font-medium text-on-surface truncate">{preview.name}</p>
                        <p className="text-xs text-on-surface-variant">
                          {evidenceFiles[i] ? (evidenceFiles[i].size / 1024 / 1024).toFixed(2) + ' MB' : ''}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        disabled={uploadEvidencesMutation.isPending}
                        className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 transition-colors disabled:opacity-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Progress Bar */}
            {uploadEvidencesMutation.isPending && (
              <div className="space-y-2 mt-4 pt-4 border-t border-outline-variant/10">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-on-surface font-medium">Đang tải lên báo cáo...</span>
                  <span className="text-primary font-bold">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-surface-container-highest h-1 rounded-full overflow-hidden">
                  <div 
                    className="bg-primary h-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="p-6 mt-auto border-t border-outline-variant/10 bg-surface-container-low">
            <button 
              type="submit" 
              disabled={uploadEvidencesMutation.isPending || isCompressing || evidenceFiles.length === 0}
              className="w-full bg-primary text-on-primary py-4 font-bold uppercase tracking-widest text-[0.6875rem] hover:bg-primary-dim transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {uploadEvidencesMutation.isPending ? 'Đang gửi...' : 'Nộp Báo cáo & Hoàn thành'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
