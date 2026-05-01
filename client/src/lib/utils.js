export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('vi-VN', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  }).format(date);
};

export const isToday = (dateString) => {
  if (!dateString) return false;
  const target = new Date(dateString);
  const now = new Date();
  return target.getDate() === now.getDate() &&
         target.getMonth() === now.getMonth() &&
         target.getFullYear() === now.getFullYear();
};

export const isPastDate = (dateString) => {
  if (!dateString) return false;
  const target = new Date(dateString);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return target < now;
};
