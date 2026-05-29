import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, ChevronDown, Filter,
  Plus, Edit3, Trash2, RefreshCw, Upload, CheckCircle,
  MessageSquare, Activity
} from 'lucide-react';
import { fetchActivityLogs } from '../api/dashboardApi';

import { 
  ACTIVITY_ACTION_LABELS, 
  ENTITY_TYPE_LABELS, 
  TASK_STATUS_LABELS 
} from '../../../lib/constants';
import { buildActivitySentence } from '../utils/activityHelper';

// Timeline dots
const ACTION_DOT_CONFIG = {
  CREATE:        { Icon: Plus,          color: 'text-success', ring: 'bg-success/15 ring-success/30' },
  UPDATE:        { Icon: Edit3,         color: 'text-info',    ring: 'bg-info/15 ring-info/30' },
  DELETE:        { Icon: Trash2,        color: 'text-danger',     ring: 'bg-danger/15 ring-danger/30' },
  STATUS_CHANGE: { Icon: RefreshCw,     color: 'text-warning',   ring: 'bg-warning/15 ring-warning/30' },
  UPLOAD:        { Icon: Upload,        color: 'text-primary',     ring: 'bg-primary/15 ring-primary/30' },
  REVIEW:        { Icon: CheckCircle,   color: 'text-violet',  ring: 'bg-violet/15 ring-violet/30' },
  COMMENT:       { Icon: MessageSquare, color: 'text-info',     ring: 'bg-info/15 ring-info/30' },
};

const ENTITY_ROUTES = {
  PROJECT: (id) => `/projects/${id}`,
  TASK: (id) => `/tasks/${id}`,
};

function formatGroupDate(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Hôm nay';
  if (d.toDateString() === yesterday.toDateString()) return 'Hôm qua';
  return d.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

function groupByDay(activities) {
  const groups = {};
  activities.forEach(a => {
    const key = new Date(a.createdAt).toDateString();
    if (!groups[key]) groups[key] = { label: formatGroupDate(a.createdAt), items: [] };
    groups[key].items.push(a);
  });
  return Object.values(groups);
}

export default function ActivityLog() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [entityTypeFilter, setEntityTypeFilter] = useState('');
  const LIMIT = 30;

  const { data, isLoading } = useQuery({
    queryKey: ['activity-log', page, entityTypeFilter],
    queryFn: () => fetchActivityLogs({ page, limit: LIMIT, entityType: entityTypeFilter || undefined }),
    keepPreviousData: true,
  });

  const activities = data?.activities || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const groups = groupByDay(activities);

  const handleEntityClick = (activity) => {
    const route = ENTITY_ROUTES[activity.entityType];
    if (route) navigate(route(activity.entityId));
  };

  return (
    <div className="max-w-4xl space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tighter text-on-surface mb-1">Nhật ký Hoạt động</h2>
          <p className="text-on-surface-variant text-sm">
            Toàn bộ thao tác trong hệ thống — <span className="text-primary font-bold">{total}</span> bản ghi.
          </p>
        </div>
        {/* Filter */}
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Filter size={14} />
          <span className="text-[10px] font-bold uppercase tracking-widest">Lọc theo:</span>
          <div className="relative">
            <select
              value={entityTypeFilter}
              onChange={e => { setEntityTypeFilter(e.target.value); setPage(1); }}
              className="appearance-none bg-surface-container-high text-on-surface text-xs font-bold uppercase tracking-widest pl-3 pr-8 py-2.5 border border-transparent hover:border-outline-variant/20 outline-none cursor-pointer transition-colors rounded-sm"
            >
              <option value="">Tất cả</option>
              {Object.entries(ENTITY_TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Timeline */}
      {isLoading ? (
        <div className="space-y-8">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="space-y-4">
              <div className="h-4 w-24 bg-surface-container-high animate-pulse rounded" />
              {Array(3).fill(0).map((_, j) => (
                <div key={j} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high animate-pulse shrink-0" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-4 bg-surface-container-high animate-pulse rounded w-3/4" />
                    <div className="h-3 bg-surface-container-high animate-pulse rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="py-24 flex flex-col items-center gap-4 text-on-surface-variant">
          <Activity size={40} className="opacity-20" />
          <p className="font-medium">Không có hoạt động nào.</p>
          <p className="text-sm text-on-surface-variant/60">Thử thay đổi bộ lọc.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {groups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-0">
              {/* Day header */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.2em] whitespace-nowrap">
                  {group.label}
                </span>
                <div className="flex-1 h-px bg-outline-variant/10" />
              </div>

              {/* Items */}
              <div className="relative ml-4">
                {/* Vertical line */}
                <div className="absolute left-3.5 top-0 bottom-0 w-px bg-outline-variant/15" />

                <div className="space-y-1">
                  {group.items.map((activity, idx) => {
                    const cfg = ACTION_DOT_CONFIG[activity.action] || {
                      Icon: Activity,
                      color: 'text-on-surface-variant', ring: 'bg-surface-container ring-outline-variant/20',
                    };
                    const { Icon } = cfg;
                    const isClickable = !!ENTITY_ROUTES[activity.entityType];

                    return (
                      <div key={activity.id} className="flex gap-5 group relative">
                        {/* Icon dot */}
                        <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-1 ring-1 ${cfg.ring}`}>
                          <Icon size={13} className={cfg.color} />
                        </div>

                        {/* Content card */}
                        <div
                          onClick={() => isClickable && handleEntityClick(activity)}
                          className={`flex-1 flex items-start justify-between py-3 px-4 mb-1 rounded-sm border border-transparent transition-all duration-150
                            ${isClickable
                              ? 'hover:bg-surface-container hover:border-outline-variant/10 cursor-pointer'
                              : ''
                            }`}
                        >
                          <div className="space-y-1.5 min-w-0">
                            {/* User + action sentence */}
                            <p className="text-sm text-on-surface-variant leading-relaxed">
                              <span className="font-bold text-on-surface mr-1.5">
                                {activity.user?.fullName || 'Hệ thống'}
                              </span>
                              {buildActivitySentence(activity)}
                            </p>

                            {/* Meta tags */}
                            <div className="flex items-center flex-wrap gap-2">
                              <span className={`text-[10px] font-bold uppercase tracking-wider ${cfg.color}`}>
                                {ACTIVITY_ACTION_LABELS[activity.action] || activity.action}
                              </span>
                              <span className="text-[10px] text-on-surface-variant/40 font-mono">
                                {ENTITY_TYPE_LABELS[activity.entityType] || activity.entityType}
                                {activity.entityId ? ` #${activity.entityId}` : ''}
                              </span>
                              {isClickable && (
                                <span className="text-[10px] text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                  → Mở
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Timestamp */}
                          <span className="text-[10px] font-mono text-on-surface-variant/40 shrink-0 ml-4 mt-0.5 whitespace-nowrap">
                            {formatTime(activity.createdAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-outline-variant/10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            Trang {page} / {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="w-9 h-9 border border-outline-variant/10 flex items-center justify-center text-on-surface-variant hover:border-primary hover:text-primary transition-all disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed">
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-9 h-9 border flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                  p === page ? 'bg-primary/10 text-primary border-primary/20' : 'border-outline-variant/10 text-on-surface-variant hover:border-primary hover:text-primary'
                }`}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="w-9 h-9 border border-outline-variant/10 flex items-center justify-center text-on-surface-variant hover:border-primary hover:text-primary transition-all disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed">
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
