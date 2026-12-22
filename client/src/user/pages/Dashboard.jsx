import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import NotificationCenter from '../components/NotificationCenter';
import TaskModal from '../components/TaskModal';
import TaskHistoryModal from '../components/TaskHistoryModal';
import TaskDateHistoryModal from '../components/TaskDateHistoryModal';
import StatsModal from '../components/StatsModal';
import ConfirmModal from '../components/ConfirmModal';
import ProjectsPage from './ProjectsPage';
import DateInput from '../../components/DateInput';
import { useTranslation } from '../../config/i18n';
import {
  ClipboardListIcon,
  ZapIcon,
  CheckCircleIcon,
  BarChartIcon,
  CalendarIcon,
  PlusIcon,
  SearchIcon,
  PencilIcon,
  TrashIcon,
  HistoryIcon,
  LightbulbIcon,
  GripVerticalIcon,
} from '../../components/Icons';

const ProjectDetailPage = lazy(() => import('./ProjectDetailPage'));

const PRIORITY_LABELS = {
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
  urgent: 'Khẩn cấp',
};

const STATUS_COLS = [
  { key: 'todo', label: 'Cần làm', icon: ClipboardListIcon },
  { key: 'in_progress', label: 'Đang làm', icon: ZapIcon },
  { key: 'done', label: 'Hoàn thành', icon: CheckCircleIcon },
];

const MOTIVATIONAL_QUOTES = [
  '⚡ Kỷ luật là chiếc cầu nối giữa mục tiêu và thành tựu!',
  '🎯 Tập trung hoàn thành từng việc nhỏ, thành công lớn sẽ tự đến.',
  '🌱 Hôm nay tốt hơn hôm qua 1% là bạn đã chiến thắng chính mình.',
  '🚀 Bắt đầu luôn là bước khó khăn nhất, nhưng bạn đã sẵn sàng!',
  '☕ Uống một ngụm nước, hít một hơi sâu và giải quyết việc tiếp theo nhé!',
];

function formatDueDate(dueDate, status) {
  if (!dueDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = dueDate.split('T')[0].split('-');
  const due = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));

  const isCompleted = status === 'done' || status === 'cancelled';
  let cls = 'ok';
  let label = `${parts[2]}/${parts[1]}/${parts[0]}`;

  if (!isCompleted) {
    if (diffDays < 0) {
      cls = 'overdue';
      label = `Quá hạn (${Math.abs(diffDays)} ngày)`;
    } else if (diffDays === 0) {
      cls = 'soon';
      label = 'Hôm nay';
    } else if (diffDays === 1) {
      cls = 'soon';
      label = 'Ngày mai';
    }
  }

  return { cls, label };
}

function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onViewHistory,
  isDragging,
  dropPlacement,
  onDragStart,
  onDragEnd,
  onCardDragOver,
  onCardDrop,
}) {
  const dueInfo = formatDueDate(task.due_date, task.status);
  const isDone = task.status === 'done';

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    const nextStatus = isDone ? 'todo' : 'done';
    onStatusChange(task.id, nextStatus);
  };

  const renderCategoryIcon = (icon) => {
    if (!icon) return '📁';
    if (typeof icon === 'string' && icon.startsWith('data:image')) {
      return <img src={icon} alt="" style={{ width: 14, height: 14, borderRadius: 3, objectFit: 'cover' }} />;
    }
    return <span>{icon}</span>;
  };

  const timeRangeStr = task.start_time
    ? `${task.start_time.slice(0, 5)}${task.end_time ? ` – ${task.end_time.slice(0, 5)}` : ''}`
    : null;

  const { t } = useTranslation();

  const statusLabels = {
    todo: t('sidebar.todo'),
    in_progress: t('sidebar.inProgress'),
    done: t('sidebar.done'),
  };

  const dropClass = dropPlacement === 'before' ? 'drop-before' : dropPlacement === 'after' ? 'drop-after' : '';

  return (
    <div
      data-task-id={task.id}
      className={`task-card ${isDragging ? 'dragging' : ''} ${dropClass} ${isDone ? 'completed-card' : ''}`}
      onClick={() => onEdit(task)}
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onCardDragOver && onCardDragOver(e, task)}
      onDrop={(e) => onCardDrop && onCardDrop(e, task)}
    >
      {dropPlacement && (
        <span className={`task-drop-pill ${dropPlacement}`}>
          ↓ Thả vào đây
        </span>
      )}
      <div className="task-card-actions" onClick={e => e.stopPropagation()}>
        {task.is_edited && (
          <button
            className="btn-icon"
            title={`Xem lịch sử chỉnh sửa (${task.edit_count || 1} lần)`}
            onClick={() => onViewHistory(task.id)}
            style={{ color: '#d97706', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <HistoryIcon size={14} />
          </button>
        )}
        <button className="btn-icon" title="Chỉnh sửa" onClick={() => onEdit(task)} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <PencilIcon size={14} />
        </button>
        <button className="btn-icon" title="Xóa" onClick={() => onDelete(task.id)} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <TrashIcon size={14} />
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
        <span className="task-drag-handle" title="Kéo lên hoặc xuống để sắp xếp vị trí">
          <GripVerticalIcon size={15} />
        </span>

        {/* Quick Checkbox */}
        <button
          className={`task-checkbox ${isDone ? 'checked' : ''}`}
          onClick={handleCheckboxClick}
          title={isDone ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'}
        >
          {isDone ? '✓' : ''}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            className="task-card-title"
            style={{
              textDecoration: isDone ? 'line-through' : 'none',
              opacity: isDone ? 0.75 : 1,
            }}
          >
            {task.title}
          </div>

          {task.description && (
            <div
              className="task-card-desc"
              style={{
                textDecoration: isDone ? 'line-through' : 'none',
                opacity: isDone ? 0.6 : 1,
              }}
            >
              {task.description}
            </div>
          )}
        </div>
      </div>

      <div className="task-card-meta" style={{ paddingLeft: '1.75rem', flexWrap: 'wrap', gap: '0.4rem' }}>
        <span className={`priority-dot ${task.priority}`} />
        <span className={`badge badge-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>

        {task.Category && (
          <span
            className="category-tag"
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
            }}
          >
            {renderCategoryIcon(task.Category.icon)}
            <span>{task.Category.name}</span>
          </span>
        )}

        {/* Due Date with (Đã chỉnh sửa) label as specified */}
        {dueInfo && (
          <span className={`due-date ${dueInfo.cls}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            📅 {dueInfo.label}
            {task.is_edited && (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  onViewHistory(task.id);
                }}
                style={{
                  color: '#d97706',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: '0.72rem',
                  marginLeft: '0.15rem',
                }}
                title="Đã chỉnh sửa. Bấm để xem so sánh lịch sử."
              >
                (Đã chỉnh sửa)
              </span>
            )}
          </span>
        )}

        {/* If no due date but edited, still show (Đã chỉnh sửa) */}
        {!dueInfo && task.is_edited && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              onViewHistory(task.id);
            }}
            style={{
              color: '#d97706',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.72rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.2rem',
            }}
            title="Đã chỉnh sửa. Bấm để xem so sánh lịch sử."
          >
            ✏️ (Đã chỉnh sửa)
          </span>
        )}

        {/* Start and end time */}
        {timeRangeStr && (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
            ⏰ {timeRangeStr}
          </span>
        )}

        {/* Story Point */}
        {task.story_points !== null && task.story_points !== undefined && (
          <span
            style={{
              fontSize: '0.72rem',
              padding: '0.1rem 0.4rem',
              borderRadius: '4px',
              background: 'rgba(99, 102, 241, 0.1)',
              color: '#6366f1',
              fontWeight: 600,
            }}
          >
            🎯 {task.story_points} SP
          </span>
        )}
      </div>

      {/* Quick Move Status Pills */}
      <div className="task-status-actions" onClick={e => e.stopPropagation()} style={{ paddingLeft: '1.75rem' }}>
        {STATUS_COLS.filter(s => s.key !== task.status).map(s => {
          const ColIcon = s.icon;
          const targetLabel = statusLabels[s.key] || s.label;
          return (
            <button
              key={s.key}
              className="status-pill-btn"
              onClick={() => onStatusChange(task.id, s.key)}
              title={`${t('dashboard.moveTo')} ${targetLabel}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
            >
              <ColIcon size={11} />
              <span>{t('dashboard.moveTo')} {targetLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isProjectsView = location.pathname.startsWith('/projects');
  const [selectedProject, setSelectedProject] = useState(null);

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, todo: 0, in_progress: 0, done: 0, overdue: 0 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [historyTaskId, setHistoryTaskId] = useState(null);
  const [showDateHistoryModal, setShowDateHistoryModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterEditStatus, setFilterEditStatus] = useState(''); // '' | 'edited' | 'unedited'
  const [filterStoryPoints, setFilterStoryPoints] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState(''); // '' (mặc định) | 'newest' | 'due_date' | 'priority'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Drag and Drop state
  const [draggingTaskId, setDraggingTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null); // { taskId, placement: 'before' | 'after' }
  const [dragOverCell, setDragOverCell] = useState(null); // { colKey, rowIdx }

  // Persistent per-cell row slots so moving/clearing a task keeps its empty cell in place
  const boardSlotStorageKey = `taskflow_board_slots_${user?.id || 'guest'}`;
  const [boardRowSlots, setBoardRowSlots] = useState(() => {
    try {
      const raw = localStorage.getItem(`taskflow_board_slots_${user?.id || 'guest'}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(boardSlotStorageKey);
      setBoardRowSlots(raw ? JSON.parse(raw) : {});
    } catch {
      setBoardRowSlots({});
    }
  }, [boardSlotStorageKey]);

  const updateBoardRowSlots = useCallback((updater) => {
    setBoardRowSlots((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(boardSlotStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota issues
      }
      return next;
    });
  }, [boardSlotStorageKey]);

  // Quick Inline Add state
  const [quickAddCol, setQuickAddCol] = useState(null);
  const [quickAddCell, setQuickAddCell] = useState(null); // { colKey, rowIdx }
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const [quickAddLoading, setQuickAddLoading] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Streak calculation (persisted per account in localStorage)
  const [streak, setStreak] = useState(() => {
    if (user?.id) {
      const saved = localStorage.getItem(`user_streak_${user.id}`);
      return saved !== null ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  useEffect(() => {
    if (user?.id) {
      localStorage.removeItem('user_streak'); // cleanup legacy global key
      const saved = localStorage.getItem(`user_streak_${user.id}`);
      if (saved !== null) {
        setStreak(parseInt(saved, 10));
      }
    }
  }, [user?.id]);

  // Daily quote selection
  const dailyQuote = useMemo(() => {
    const day = new Date().getDate();
    return MOTIVATIONAL_QUOTES[day % MOTIVATIONAL_QUOTES.length];
  }, []);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchAll = useCallback(async () => {
    try {
      const params = { limit: 100, tz_offset: new Date().getTimezoneOffset() };
      if (filterStatus) params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;
      if (filterCategory) params.category_id = filterCategory;
      if (filterEditStatus) params.is_edited = filterEditStatus;
      if (filterStoryPoints) params.story_points = filterStoryPoints;
      if (filterDate) {
        params.filter_date = filterDate;
        params.created_from = new Date(`${filterDate}T00:00:00`).toISOString();
        params.created_to = new Date(`${filterDate}T23:59:59.999`).toISOString();
      }
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

      const { data: body } = await api.get('/tasks/dashboard', { params });
      const payload = body.data;

      setTasks(payload.tasks);
      setStats(payload.stats);
      if (payload.stats?.streak !== undefined) {
        setStreak(payload.stats.streak);
        if (user?.id) {
          localStorage.setItem(`user_streak_${user.id}`, String(payload.stats.streak));
        }
      }
      setCategories(payload.categories);
    } catch {
      toast.error('Không thể tải dữ liệu nhiệm vụ');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterPriority, filterCategory, filterEditStatus, filterStoryPoints, filterDate, debouncedSearch, user?.id]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Celebrate with confetti (Tải động theo yêu cầu để tăng tốc độ nạp trang ban đầu)
  const triggerCelebration = async () => {
    try {
      const { default: confetti } = await import('canvas-confetti');
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4f46e5', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'],
      });
    } catch {
      // Non-critical animation fallback
    }
  };

  const handleDelete = (id) => {
    const task = tasks.find(t => t.id === id) || { id, title: 'nhiệm vụ này' };
    setTaskToDelete(task);
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    const deletedId = String(taskToDelete.id);
    try {
      await api.delete(`/tasks/${taskToDelete.id}`);
      updateBoardRowSlots((prev) => {
        if (!(deletedId in prev)) return prev;
        const next = { ...prev };
        delete next[deletedId];
        return next;
      });
      toast.success('Đã xóa nhiệm vụ');
      setTaskToDelete(null);
      fetchAll();
    } catch {
      toast.error('Xóa thất bại');
    }
  };

  // Global listener to ensure dragging state is ALWAYS cleaned up
  useEffect(() => {
    const clearDragState = () => {
      setDraggingTaskId(null);
      setDragOverCol(null);
      setDragOverTarget(null);
      setDragOverCell(null);
    };
    window.addEventListener('dragend', clearDragState);
    window.addEventListener('drop', clearDragState);
    window.addEventListener('mouseup', clearDragState);
    return () => {
      window.removeEventListener('dragend', clearDragState);
      window.removeEventListener('drop', clearDragState);
      window.removeEventListener('mouseup', clearDragState);
    };
  }, []);

  // Drag and drop handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(taskId));
    setDraggingTaskId(taskId);
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
    setDragOverCol(null);
    setDragOverTarget(null);
    setDragOverCell(null);
  };

  // Tính toán vị trí chèn cho chế độ lọc 1 cột (filterStatus)
  const findDropSlot = (boardEl, clientY, targetStatus, draggedId) => {
    const colOrder = sortedTasks.filter((t) => t.status === targetStatus);
    const otherTasks = colOrder.filter((t) => t.id !== draggedId);
    if (otherTasks.length === 0) {
      return { targetTaskId: null, placement: 'after', isNoOp: draggedId != null && colOrder.some((t) => t.id === draggedId) };
    }

    const cardEls = boardEl
      ? Array.from(boardEl.querySelectorAll(`[data-col-status="${targetStatus}"] [data-task-id]`)).filter(
          (el) => Number(el.dataset.taskId) !== draggedId
        )
      : [];

    let targetTaskId = null;
    let placement = 'after';

    if (cardEls.length > 0) {
      for (const el of cardEls) {
        const rect = el.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (clientY < midY) {
          targetTaskId = Number(el.dataset.taskId);
          placement = 'before';
          break;
        }
      }
      if (targetTaskId == null) {
        targetTaskId = Number(cardEls[cardEls.length - 1].dataset.taskId);
        placement = 'after';
      }
    } else {
      targetTaskId = otherTasks[otherTasks.length - 1].id;
      placement = 'after';
    }

    let isNoOp = false;
    const draggedTask = tasks.find((t) => t.id === draggedId);
    if (draggedTask && draggedTask.status === targetStatus) {
      let insertIdx = otherTasks.length;
      const tIdx = otherTasks.findIndex((t) => t.id === targetTaskId);
      if (tIdx !== -1) {
        insertIdx = placement === 'after' ? tIdx + 1 : tIdx;
      }
      const nextOrder = [...otherTasks];
      nextOrder.splice(insertIdx, 0, draggedTask);
      isNoOp = nextOrder.every((t, i) => t.id === colOrder[i]?.id);
    }

    return { targetTaskId, placement, isNoOp };
  };

  const handleDragOver = (e, colKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== colKey) {
      setDragOverCol(colKey);
    }

    const boardEl = e.currentTarget.closest('[data-kanban-board]') || e.currentTarget;
    const slot = findDropSlot(boardEl, e.clientY, colKey, draggingTaskId);
    if (slot.isNoOp || slot.targetTaskId == null) {
      if (dragOverTarget) setDragOverTarget(null);
    } else if (dragOverTarget?.taskId !== slot.targetTaskId || dragOverTarget?.placement !== slot.placement) {
      setDragOverTarget({ taskId: slot.targetTaskId, placement: slot.placement });
    }
  };

  const handleCellDragOver = (e, colKey, rowIdx) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCol !== colKey) setDragOverCol(colKey);
    if (dragOverTarget) setDragOverTarget(null);
    if (dragOverCell?.colKey !== colKey || dragOverCell?.rowIdx !== rowIdx) {
      setDragOverCell({ colKey, rowIdx });
    }
  };

  const reorderAndPersist = async (draggedId, targetStatus, targetTaskId = null, placement = 'before') => {
    const draggedTask = tasks.find((t) => t.id === draggedId);
    if (!draggedTask) return;

    const colTasks = sortedTasks.filter((t) => t.status === targetStatus && t.id !== draggedId);
    let insertIdx = colTasks.length;

    if (targetTaskId != null) {
      const targetIdx = colTasks.findIndex((t) => t.id === targetTaskId);
      if (targetIdx !== -1) {
        insertIdx = placement === 'after' ? targetIdx + 1 : targetIdx;
      }
    }

    const updatedDragged = { ...draggedTask, status: targetStatus };
    const reorderedCol = [...colTasks];
    reorderedCol.splice(insertIdx, 0, updatedDragged);

    const posMap = new Map(reorderedCol.map((t, idx) => [t.id, idx]));
    const orderedIds = reorderedCol.map((t) => t.id);
    const statusChanged = draggedTask.status !== targetStatus;
    const prevOrderedIds = sortedTasks.filter((t) => t.status === targetStatus).map((t) => t.id);

    if (!statusChanged && prevOrderedIds.length === orderedIds.length && prevOrderedIds.every((id, i) => id === orderedIds[i])) {
      return;
    }

    setSortBy('');
    setTasks((prev) =>
      prev.map((t) =>
        posMap.has(t.id) ? { ...t, status: targetStatus, position: posMap.get(t.id) } : t
      )
    );
    try {
      if (statusChanged) {
        await api.patch(`/tasks/${draggedId}/status`, { status: targetStatus });
        if (targetStatus === 'done') {
          triggerCelebration();
          toast.success('Xuất sắc! Đã hoàn thành nhiệm vụ 🎉');
        } else {
          toast.success('Đã cập nhật trạng thái');
        }
      }
      await api.patch('/tasks/reorder', { orderedIds });
      if (statusChanged) fetchAll();
    } catch {
      toast.error('Không thể lưu vị trí nhiệm vụ');
      fetchAll();
    }
  };

  const handleCardDragOver = (e, targetTask) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';

    const boardEl = e.currentTarget.closest('[data-kanban-board]') || e.currentTarget.parentElement;
    const slot = findDropSlot(boardEl, e.clientY, targetTask.status, draggingTaskId);

    if (dragOverCol !== targetTask.status) {
      setDragOverCol(targetTask.status);
    }
    if (slot.isNoOp || slot.targetTaskId == null) {
      if (dragOverTarget) setDragOverTarget(null);
    } else if (dragOverTarget?.taskId !== slot.targetTaskId || dragOverTarget?.placement !== slot.placement) {
      setDragOverTarget({ taskId: slot.targetTaskId, placement: slot.placement });
    }
  };

  const resolveDropSlot = (containerEl, clientY, targetStatus, draggedId) => {
    if (dragOverTarget?.taskId && dragOverTarget.taskId !== draggedId) {
      const targetObj = tasks.find((t) => t.id === dragOverTarget.taskId);
      if (targetObj && targetObj.status === targetStatus) {
        return {
          targetTaskId: dragOverTarget.taskId,
          placement: dragOverTarget.placement,
          isNoOp: false,
        };
      }
    }
    return findDropSlot(containerEl, clientY, targetStatus, draggedId);
  };

  const handleCardDrop = async (e, targetTask) => {
    e.preventDefault();
    e.stopPropagation();

    const taskId = parseInt(e.dataTransfer.getData('text/plain'), 10);
    const boardEl = e.currentTarget.closest('[data-kanban-board]') || e.currentTarget.parentElement;
    const slot = resolveDropSlot(boardEl, e.clientY, targetTask.status, taskId || draggingTaskId);

    setDragOverCol(null);
    setDragOverTarget(null);
    setDragOverCell(null);
    setDraggingTaskId(null);

    if (!taskId || slot.isNoOp) return;

    await reorderAndPersist(taskId, targetTask.status, slot.targetTaskId, slot.placement);
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskIdStr = e.dataTransfer.getData('text/plain');
    const taskId = parseInt(taskIdStr, 10);

    const boardEl = e.currentTarget.closest('[data-kanban-board]') || e.currentTarget;
    const slot = resolveDropSlot(boardEl, e.clientY, targetStatus, taskId || draggingTaskId);

    setDragOverCol(null);
    setDragOverTarget(null);
    setDragOverCell(null);
    setDraggingTaskId(null);

    if (!taskId || slot.isNoOp) return;

    await reorderAndPersist(taskId, targetStatus, slot.targetTaskId, slot.placement);
  };

  // Quick inline add (tạo từ footer cột hoặc trực tiếp ngay tại ô trống)
  const handleQuickAdd = async (e, status, targetRowIdx = null) => {
    e.preventDefault();
    if (!quickAddTitle.trim()) {
      setQuickAddCol(null);
      setQuickAddCell(null);
      return;
    }

    setQuickAddLoading(true);
    try {
      const { data: resBody } = await api.post('/tasks', {
        title: quickAddTitle.trim(),
        status,
        priority: 'medium',
        category_id: filterCategory ? parseInt(filterCategory) : null,
      });
      const created = resBody?.data?.task;
      if (created?.id && targetRowIdx != null) {
        const nextSlots = { ...boardRowSlots };
        for (const [id, r] of boardGrid.taskRowMap.entries()) {
          nextSlots[String(id)] = r;
        }
        nextSlots[String(created.id)] = targetRowIdx;
        updateBoardRowSlots(nextSlots);
      }
      toast.success('Đã thêm nhanh nhiệm vụ ⚡');
      setQuickAddTitle('');
      setQuickAddCol(null);
      setQuickAddCell(null);
      fetchAll();
    } catch {
      toast.error('Thêm nhanh thất bại');
    } finally {
      setQuickAddLoading(false);
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setEditTask(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditTask(null);
  };

  const handleModalSave = () => {
    handleModalClose();
    fetchAll();
  };

  // Sort tasks
  const sortedTasks = useMemo(() => {
    const list = [...tasks];
    if (sortBy === 'due_date') {
      return list.sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
      });
    }
    if (sortBy === 'priority') {
      const order = { urgent: 4, high: 3, medium: 2, low: 1 };
      return list.sort((a, b) => (order[b.priority] || 0) - (order[a.priority] || 0));
    }
    if (sortBy === 'newest') {
      return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    // Thứ tự mặc định (theo vị trí ô hiện tại, mới nhất lên trước nếu trùng)
    return list.sort((a, b) => {
      const posDiff = (a.position ?? 0) - (b.position ?? 0);
      if (posDiff !== 0) return posDiff;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [tasks, sortBy]);

  const activeCategoryObj = categories.find(c => c.id === filterCategory);
  const completionPct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  // Build grid slots per column so moved tasks leave their old cell empty instead of collapsing upward
  const boardGrid = useMemo(() => {
    const cols = {};
    const taskRowMap = new Map();
    let maxRowUsed = -1;

    for (const col of STATUS_COLS) {
      const colTasks = sortedTasks.filter((t) => t.status === col.key);
      const slotMap = new Map();

      if (!sortBy) {
        const unplaced = [];
        for (const t of colTasks) {
          const savedRow = boardRowSlots[String(t.id)];
          if (Number.isInteger(savedRow) && savedRow >= 0 && !slotMap.has(savedRow)) {
            slotMap.set(savedRow, t);
            taskRowMap.set(t.id, savedRow);
            if (savedRow > maxRowUsed) maxRowUsed = savedRow;
          } else {
            unplaced.push(t);
          }
        }
        for (const t of unplaced) {
          let r = 0;
          while (slotMap.has(r)) r++;
          slotMap.set(r, t);
          taskRowMap.set(t.id, r);
          if (r > maxRowUsed) maxRowUsed = r;
        }
      } else {
        colTasks.forEach((t, idx) => {
          slotMap.set(idx, t);
          taskRowMap.set(t.id, idx);
          if (idx > maxRowUsed) maxRowUsed = idx;
        });
      }

      cols[col.key] = { slotMap, tasks: colTasks };
    }

    return {
      cols,
      taskRowMap,
      maxRows: Math.max(4, maxRowUsed + 2),
    };
  }, [sortedTasks, sortBy, boardRowSlots]);

  const moveTaskToCell = async (draggedId, targetStatus, targetRowIdx = null) => {
    const draggedTask = tasks.find((t) => t.id === draggedId);
    if (!draggedTask) return;

    const sourceStatus = draggedTask.status;
    const sourceRow = boardGrid.taskRowMap.get(draggedId) ?? 0;
    const targetSlotMap = boardGrid.cols[targetStatus]?.slotMap || new Map();

    // Lock current row positions for every task so old cells stay empty when a task leaves
    const nextSlots = { ...boardRowSlots };
    for (const [id, r] of boardGrid.taskRowMap.entries()) {
      nextSlots[String(id)] = r;
    }

    let resolvedTargetRow = targetRowIdx;
    if (resolvedTargetRow == null || resolvedTargetRow < 0) {
      let r = 0;
      while (targetSlotMap.has(r) && targetSlotMap.get(r).id !== draggedId) r++;
      resolvedTargetRow = r;
    }

    const occupant = targetSlotMap.get(resolvedTargetRow);
    if (occupant && occupant.id === draggedId && sourceStatus === targetStatus) {
      return;
    }

    if (occupant && occupant.id !== draggedId) {
      if (sourceStatus === targetStatus) {
        nextSlots[String(draggedId)] = resolvedTargetRow;
        nextSlots[String(occupant.id)] = sourceRow;
      } else {
        nextSlots[String(draggedId)] = resolvedTargetRow;
        let curTask = occupant;
        let nextR = resolvedTargetRow + 1;
        while (curTask) {
          const existing = targetSlotMap.get(nextR);
          nextSlots[String(curTask.id)] = nextR;
          curTask = existing && existing.id !== curTask.id ? existing : null;
          nextR++;
        }
      }
    } else {
      nextSlots[String(draggedId)] = resolvedTargetRow;
    }

    const statusChanged = sourceStatus !== targetStatus;
    const targetColEntries = tasks
      .filter((t) => t.id === draggedId || t.status === targetStatus)
      .map((t) => ({ id: t.id, row: nextSlots[String(t.id)] ?? 0 }))
      .sort((a, b) => a.row - b.row);
    const orderedIds = targetColEntries.map((item) => item.id);
    const posMap = new Map(orderedIds.map((id, idx) => [id, idx]));

    setSortBy('');
    updateBoardRowSlots(nextSlots);
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === draggedId) {
          return { ...t, status: targetStatus, position: posMap.get(t.id) ?? t.position };
        }
        return posMap.has(t.id) ? { ...t, position: posMap.get(t.id) } : t;
      })
    );

    try {
      if (statusChanged) {
        await api.patch(`/tasks/${draggedId}/status`, { status: targetStatus });
        if (targetStatus === 'done') {
          triggerCelebration();
          toast.success('Xuất sắc! Đã hoàn thành nhiệm vụ 🎉');
        } else {
          toast.success('Đã cập nhật trạng thái');
        }
      }
      if (orderedIds.length > 0) {
        await api.patch('/tasks/reorder', { orderedIds });
      }
    } catch {
      toast.error('Không thể lưu vị trí nhiệm vụ');
      fetchAll();
    }
  };

  const handleCellDrop = async (e, targetStatus, targetRowIdx = null) => {
    e.preventDefault();
    e.stopPropagation();

    const taskId = parseInt(e.dataTransfer.getData('text/plain'), 10) || draggingTaskId;
    setDragOverCol(null);
    setDragOverTarget(null);
    setDragOverCell(null);
    setDraggingTaskId(null);

    if (!taskId) return;
    await moveTaskToCell(taskId, targetStatus, targetRowIdx);
  };

  const handleStatusChange = async (id, status) => {
    const currentRow = boardGrid.taskRowMap.get(id);
    const targetSlotMap = boardGrid.cols[status]?.slotMap || new Map();

    if (!filterStatus && currentRow != null) {
      let destRow = currentRow;
      if (targetSlotMap.has(destRow)) {
        destRow = 0;
        while (targetSlotMap.has(destRow)) destRow++;
      }
      await moveTaskToCell(id, status, destRow);
      return;
    }

    try {
      await api.patch(`/tasks/${id}/status`, { status });
      if (status === 'done') {
        triggerCelebration();
        toast.success('Xuất sắc! Đã hoàn thành nhiệm vụ 🎉');
      } else {
        toast.success('Đã cập nhật trạng thái');
      }
      fetchAll();
    } catch {
      toast.error('Cập nhật thất bại');
    }
  };

  const handleFilterChange = (status) => {
    if (isProjectsView) {
      navigate('/dashboard');
    }
    setFilterStatus(status);
    setFilterCategory('');
  };

  const handleCategoryChange = (catId) => {
    if (isProjectsView) {
      navigate('/dashboard');
    }
    setFilterCategory(catId);
    setFilterStatus('');
  };

  const handleResetToHome = () => {
    if (isProjectsView) {
      navigate('/dashboard');
    }
    setSelectedProject(null);
    setFilterStatus('');
    setFilterCategory('');
    setFilterPriority('');
    setFilterEditStatus('');
    setFilterStoryPoints('');
    setFilterDate('');
    setSearch('');
    setDebouncedSearch('');
    setSortBy('');
  };

  return (
    <div className="app-layout">
      <Sidebar
        categories={categories}
        user={user}
        activeFilter={isProjectsView ? '' : filterStatus}
        activeCategory={isProjectsView ? '' : filterCategory}
        onFilterChange={handleFilterChange}
        onCategoryChange={handleCategoryChange}
        onResetToHome={handleResetToHome}
        onRefresh={fetchAll}
        onCategoryDeleted={(categoryId) => setCategories(prev => prev.filter(category => category.id !== categoryId))}
        onOpenStats={() => setShowStatsModal(true)}
        onSelectProjects={() => setSelectedProject(null)}
        streak={streak}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-content" id="main-content">
        {isProjectsView ? (
          selectedProject ? (
            <Suspense fallback={<div className="page-loader"><div className="spinner" /></div>}>
              <ProjectDetailPage
                project={selectedProject}
                onBack={() => setSelectedProject(null)}
              />
            </Suspense>
          ) : (
            <ProjectsPage onSelectProject={setSelectedProject} />
          )
        ) : loading ? (
          <div className="page-loader">
            <div className="spinner" />
            <p style={{ color: 'var(--text-secondary)' }}>Đang tải bảng nhiệm vụ...</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              title="Mở menu"
            >
              ☰
            </button>
            <div>
              <h2 className="header-title">{t('dashboard.title')}</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t('dashboard.hello')}, {user?.name || user?.email} 👋
              </p>
            </div>
          </div>

          <div className="header-actions">
            {/* Task Date History Button */}
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setShowDateHistoryModal(true)}
              title={t('dashboard.dateHistory')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <CalendarIcon size={15} />
              <span>{t('dashboard.dateHistory')}</span>
            </button>

            <button
              id="add-task-btn"
              className="btn btn-primary"
              onClick={handleAddNew}
              title={t('dashboard.addTask')}
              aria-label={t('dashboard.addTask')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <PlusIcon size={16} />
              <span>{t('dashboard.addTask')}</span>
            </button>
            <NotificationCenter />
          </div>
        </header>

        <div className="page-container">
          {/* Daily Motivation Banner */}
          <div
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              padding: '0.65rem 1rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.84rem',
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <LightbulbIcon size={18} style={{ color: '#f59e0b', flexShrink: 0 }} />
              <span style={{ fontWeight: 500 }}>{dailyQuote}</span>
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {t('dashboard.dragHint')} 🖐️
            </span>
          </div>

          {/* System Statistics Cards */}
          <div className="stats-grid">
            {[
              { cls: 'total', icon: BarChartIcon, value: stats.total, label: t('dashboard.stat.total'), filter: '' },
              { cls: 'todo', icon: ClipboardListIcon, value: stats.todo, label: t('sidebar.todo'), filter: 'todo' },
              { cls: 'progress', icon: ZapIcon, value: stats.in_progress, label: t('sidebar.inProgress'), filter: 'in_progress' },
              { cls: 'done', icon: CheckCircleIcon, value: stats.done, label: t('sidebar.done'), filter: 'done' },
              { cls: 'overdue', icon: CalendarIcon, value: stats.overdue, label: t('dashboard.stat.overdue'), filter: '' },
            ].map(s => {
              const StatIcon = s.icon;
              return (
                <div
                  key={s.cls}
                  className={`stat-card ${s.cls}`}
                  onClick={() => {
                    if (s.filter) {
                      setFilterCategory('');
                      setFilterStatus(s.filter);
                    } else {
                      setFilterStatus('');
                    }
                  }}
                >
                  <div className="stat-icon">
                    <StatIcon size={22} />
                  </div>
                  <div>
                    <div className="stat-value">{s.value}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          {stats.total > 0 && (
            <div className="card" style={{ marginBottom: '1.25rem', padding: '0.85rem 1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {t('dashboard.progress')}
                </span>
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--primary)' }}>
                  {completionPct}% ({stats.done}/{stats.total})
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${completionPct}%` }} />
              </div>
            </div>
          )}

          {/* Filters, Search & Sort */}
          {(() => {
            const hasActiveFilters = Boolean(
              filterStatus ||
              filterPriority ||
              filterCategory ||
              search ||
              filterEditStatus ||
              filterStoryPoints ||
              filterDate
            );
            const resetAllFilters = () => {
              setFilterStatus('');
              setFilterPriority('');
              setFilterCategory('');
              setSearch('');
              setFilterEditStatus('');
              setFilterStoryPoints('');
              setFilterDate('');
            };

            return (
              <>
                <div className="filter-bar">
                  <div className="search-input-wrapper">
                    <span className="search-icon"><SearchIcon size={16} /></span>
                    <input
                      id="search-tasks"
                      type="text"
                      className="form-input"
                      placeholder={t('dashboard.searchPlaceholder')}
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                    />
                  </div>

                  {/* Edit History Filter */}
                  <select
                    id="filter-edit-status"
                    className="form-select"
                    style={{ width: 'auto' }}
                    value={filterEditStatus}
                    onChange={e => setFilterEditStatus(e.target.value)}
                    title="Lọc theo lịch sử chỉnh sửa"
                  >
                    <option value="">{t('dashboard.allTasks')}</option>
                    <option value="edited">✏️ Đã chỉnh sửa</option>
                    <option value="unedited">📄 Chưa chỉnh sửa</option>
                  </select>

                  <select
                    id="filter-priority"
                    className="form-select"
                    style={{ width: 'auto' }}
                    value={filterPriority}
                    onChange={e => setFilterPriority(e.target.value)}
                  >
                    <option value="">{t('dashboard.allPriority')}</option>
                    <option value="low">Thấp</option>
                    <option value="medium">Trung bình</option>
                    <option value="high">Cao</option>
                    <option value="urgent">Khẩn cấp</option>
                  </select>

                  {/* Story Points Filter */}
                  <select
                    id="filter-story-points"
                    className="form-select"
                    style={{ width: 'auto' }}
                    value={filterStoryPoints}
                    onChange={e => setFilterStoryPoints(e.target.value)}
                    title="Lọc theo Story Points"
                  >
                    <option value="">{t('dashboard.allSp')}</option>
                    {[1, 2, 3, 5, 8, 13].map(sp => (
                      <option key={sp} value={sp}>🎯 {sp} SP</option>
                    ))}
                  </select>

                  {/* Date Filter */}
                  <DateInput
                    id="filter-date"
                    style={{ width: 'auto', padding: '0.4rem 0.65rem' }}
                    value={filterDate}
                    onChange={e => setFilterDate(e.target.value)}
                    title="Lọc theo ngày tạo hoặc ngày thực hiện"
                    pickerTitle="Chọn ngày cần lọc"
                  />

                  <select
                    className="form-select"
                    style={{ width: 'auto' }}
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    title="Sắp xếp nhiệm vụ"
                  >
                    <option value="">{t('dashboard.sortDefault')}</option>
                    <option value="newest">🕒 {t('dashboard.sortNewest')}</option>
                    <option value="due_date">📅 {t('dashboard.sortDue')}</option>
                    <option value="priority">🔥 {t('dashboard.sortPriority')}</option>
                  </select>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={!hasActiveFilters}
                    onClick={resetAllFilters}
                    style={{
                      opacity: hasActiveFilters ? 1 : 0.55,
                      cursor: hasActiveFilters ? 'pointer' : 'default',
                    }}
                    title={hasActiveFilters ? t('dashboard.clearFilters') : undefined}
                  >
                    ✕ {t('dashboard.clearFilters')}
                  </button>
                </div>

                {activeCategoryObj && (
                  <div style={{ marginTop: '-0.75rem', marginBottom: '1rem' }}>
                    <span
                      className="badge"
                      style={{
                        background: 'var(--primary-light)',
                        color: 'var(--primary-text)',
                        fontSize: '0.78rem',
                        padding: '0.35rem 0.65rem',
                      }}
                    >
                      {activeCategoryObj.icon} Danh mục: {activeCategoryObj.name}
                      <button
                        type="button"
                        onClick={() => setFilterCategory('')}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 4, fontWeight: 'bold' }}
                      >
                        ✕
                      </button>
                    </span>
                  </div>
                )}
              </>
            );
          })()}

          {/* Kanban Board as Aligned 3-Column Table */}
          {filterStatus ? (
            <div
              data-kanban-board=""
              data-col-status={filterStatus}
              style={{ display: 'grid', gap: '0.65rem' }}
              onDragOver={(e) => handleDragOver(e, filterStatus)}
              onDrop={(e) => handleDrop(e, filterStatus)}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                  Đang lọc: {STATUS_COLS.find(s => s.key === filterStatus)?.label} ({tasks.length})
                </h3>
              </div>
              {sortedTasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🎯</div>
                  <h3>Không có nhiệm vụ nào</h3>
                  <p>Không có nhiệm vụ nào phù hợp với bộ lọc hiện tại</p>
                  <button className="btn btn-primary btn-sm" onClick={handleAddNew}>＋ Tạo nhiệm vụ mới</button>
                </div>
              ) : (
                sortedTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    onViewHistory={id => setHistoryTaskId(id)}
                    isDragging={draggingTaskId === task.id}
                    dropPlacement={dragOverTarget?.taskId === task.id ? dragOverTarget.placement : null}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onCardDragOver={handleCardDragOver}
                    onCardDrop={handleCardDrop}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="kanban-table-wrapper">
              <div
                className="kanban-table-board"
                data-kanban-board=""
                onDragLeave={(e) => {
                  if (e.currentTarget.contains(e.relatedTarget)) return;
                  setDragOverCol(null);
                  setDragOverTarget(null);
                  setDragOverCell(null);
                }}
              >
                {/* Row 0: Aligned Table Column Headers */}
                {STATUS_COLS.map((col, colIdx) => {
                  const ColIcon = col.icon;
                  const colTasks = boardGrid.cols[col.key]?.tasks || [];
                  const isDragOver = dragOverCol === col.key;
                  const colTitle =
                    col.key === 'todo'
                      ? t('sidebar.todo')
                      : col.key === 'in_progress'
                        ? t('sidebar.inProgress')
                        : t('sidebar.done');
                  return (
                    <div
                      key={`hdr-${col.key}`}
                      data-col-status={col.key}
                      className={`kanban-table-header-cell ${isDragOver ? 'drag-over-col' : ''} ${colIdx === STATUS_COLS.length - 1 ? 'last-col' : ''}`}
                      onDragOver={(e) => handleCellDragOver(e, col.key, null)}
                      onDrop={(e) => handleCellDrop(e, col.key, null)}
                    >
                      <div className="kanban-col-title">
                        <span className="kanban-col-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
                          <ColIcon size={16} />
                        </span>
                        <span>{colTitle}</span>
                      </div>
                      <span className="kanban-count">{colTasks.length}</span>
                    </div>
                  );
                })}

                {/* Body Rows: Independent Grid Cells (leaving a cell keeps it empty without collapsing rows up) */}
                {Array.from({ length: boardGrid.maxRows }, (_, rowIdx) =>
                  STATUS_COLS.map((col, colIdx) => {
                    const colData = boardGrid.cols[col.key];
                    const task = colData?.slotMap.get(rowIdx);
                    const isDragOverCol = dragOverCol === col.key;
                    const isTargetCell =
                      draggingTaskId != null &&
                      dragOverCell?.colKey === col.key &&
                      dragOverCell?.rowIdx === rowIdx &&
                      task?.id !== draggingTaskId;

                    return (
                      <div
                        key={`cell-${rowIdx}-${col.key}`}
                        data-col-status={col.key}
                        className={`kanban-table-cell ${isDragOverCol ? 'drag-over-col' : ''} ${isTargetCell ? 'drag-over-target' : ''} ${colIdx === STATUS_COLS.length - 1 ? 'last-col' : ''}`}
                        onDragOver={(e) => handleCellDragOver(e, col.key, rowIdx)}
                        onDrop={(e) => handleCellDrop(e, col.key, rowIdx)}
                      >
                        {task ? (
                          <TaskCard
                            task={task}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onStatusChange={handleStatusChange}
                            onViewHistory={id => setHistoryTaskId(id)}
                            isDragging={draggingTaskId === task.id}
                            dropPlacement={null}
                            onDragStart={handleDragStart}
                            onDragEnd={handleDragEnd}
                            onCardDragOver={(e) => handleCellDragOver(e, col.key, rowIdx)}
                            onCardDrop={(e) => handleCellDrop(e, col.key, rowIdx)}
                          />
                        ) : quickAddCell?.colKey === col.key && quickAddCell?.rowIdx === rowIdx ? (
                          <form
                            className="kanban-cell-quick-form"
                            onSubmit={(e) => handleQuickAdd(e, col.key, rowIdx)}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="text"
                              className="form-input"
                              style={{ fontSize: '0.82rem', padding: '0.45rem 0.65rem' }}
                              placeholder="Nhập tiêu đề và nhấn Enter..."
                              value={quickAddTitle}
                              onChange={(e) => setQuickAddTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                  setQuickAddCell(null);
                                  setQuickAddTitle('');
                                }
                              }}
                              autoFocus
                              disabled={quickAddLoading}
                            />
                            <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.4rem' }}>
                              <button
                                type="submit"
                                className="btn btn-primary btn-sm"
                                style={{ flex: 1, fontSize: '0.75rem' }}
                                disabled={quickAddLoading || !quickAddTitle.trim()}
                              >
                                {quickAddLoading ? 'Đang tạo...' : 'Tạo'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => {
                                  setQuickAddCell(null);
                                  setQuickAddTitle('');
                                }}
                              >
                                Hủy
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            type="button"
                            className={`kanban-table-empty-slot clickable ${isTargetCell ? 'active' : ''}`}
                            title="Bấm để tạo nhiệm vụ tại ô này"
                            onClick={() => {
                              setQuickAddCol(null);
                              setQuickAddCell({ colKey: col.key, rowIdx });
                              setQuickAddTitle('');
                            }}
                          >
                            {isTargetCell ? (
                              <span>↓ Thả vào ô này</span>
                            ) : (
                              <span className="kanban-empty-plus">+</span>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })
                )}

                {/* Footer Row: Aligned Quick Inline Add Across All 3 Columns */}
                {STATUS_COLS.map((col, colIdx) => {
                  const isDragOver = dragOverCol === col.key;
                  return (
                    <div
                      key={`ftr-${col.key}`}
                      data-col-status={col.key}
                      className={`kanban-table-footer-cell ${isDragOver ? 'drag-over-col' : ''} ${colIdx === STATUS_COLS.length - 1 ? 'last-col' : ''}`}
                      onDragOver={(e) => handleCellDragOver(e, col.key, null)}
                      onDrop={(e) => handleCellDrop(e, col.key, null)}
                    >
                      {quickAddCol === col.key ? (
                        <form onSubmit={(e) => handleQuickAdd(e, col.key)}>
                          <input
                            type="text"
                            className="form-input"
                            style={{ fontSize: '0.82rem', padding: '0.45rem 0.65rem' }}
                            placeholder="Gõ tiêu đề và nhấn Enter..."
                            value={quickAddTitle}
                            onChange={e => setQuickAddTitle(e.target.value)}
                            autoFocus
                            disabled={quickAddLoading}
                          />
                          <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.35rem' }}>
                            <button
                              type="submit"
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1, fontSize: '0.75rem' }}
                              disabled={quickAddLoading}
                            >
                              {quickAddLoading ? 'Đang thêm...' : 'Thêm'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => {
                                setQuickAddCol(null);
                                setQuickAddTitle('');
                              }}
                            >
                              Hủy
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button
                          className="quick-add-btn"
                          onClick={() => {
                            setQuickAddCell(null);
                            setQuickAddCol(col.key);
                            setQuickAddTitle('');
                          }}
                        >
                          {t('dashboard.quickAdd')}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
          </>
        )}
      </main>

      {/* Task Edit/Create Modal */}
      {showModal && (
        <TaskModal
          task={editTask}
          categories={categories}
          onClose={handleModalClose}
          onSave={handleModalSave}
          onViewHistory={id => setHistoryTaskId(id)}
        />
      )}

      {/* Analytics & Achievements Modal */}
      {showStatsModal && (
        <StatsModal
          stats={stats}
          tasks={tasks}
          categories={categories}
          streak={streak}
          onClose={() => setShowStatsModal(false)}
        />
      )}

      {/* Modern Confirm Modal */}
      {taskToDelete && (
        <ConfirmModal
          isOpen={!!taskToDelete}
          title="Xác nhận xóa nhiệm vụ"
          message={`Bạn có chắc muốn xóa nhiệm vụ "${taskToDelete.title}"?\nHành động này không thể hoàn tác.`}
          confirmText="Xóa nhiệm vụ"
          cancelText="Hủy bỏ"
          variant="danger"
          icon={<TrashIcon size={20} />}
          onConfirm={handleConfirmDelete}
          onClose={() => setTaskToDelete(null)}
        />
      )}

      {/* Task Edit History Modal */}
      {historyTaskId && (
        <TaskHistoryModal
          taskId={historyTaskId}
          onClose={() => setHistoryTaskId(null)}
        />
      )}

      {/* Task Date History Modal */}
      {showDateHistoryModal && (
        <TaskDateHistoryModal
          isOpen={showDateHistoryModal}
          onClose={() => setShowDateHistoryModal(false)}
          onViewTaskHistory={id => setHistoryTaskId(id)}
          onEditTask={task => handleEdit(task)}
        />
      )}
    </div>
  );
}
