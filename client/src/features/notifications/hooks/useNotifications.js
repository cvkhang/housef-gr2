import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from '../api/notificationsApi';

export const useNotifications = () => {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
    refetchInterval: 30000, // poll every 30s
    select: (data) => ({
      notifications: data?.notifications || [],
      unreadCount: (data?.notifications || []).filter(n => !n.isRead).length,
    }),
  });
};

export const useMarkRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
};

export const useMarkAllRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
};


//Lắng nghe Socket.io event "notification:new" và invalidate cache
export const useNotificationSocket = (socket) => {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!socket) return;
    const handler = () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    };
    socket.on('notification:new', handler);
    return () => socket.off('notification:new', handler);
  }, [socket, queryClient]);
};
