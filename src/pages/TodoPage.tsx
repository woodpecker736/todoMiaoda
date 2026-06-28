
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    CheckCircle2,
    Circle,
    Trash2,
    Plus,
    ClipboardList,
    Sparkles,
    Pencil,
    X,
    Check,
    Flame,
    Coffee,
    Leaf,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface Todo {
    id: string;
    text: string;
    completed: boolean;
    priority: 'high' | 'medium' | 'low';
    createdAt: number;
}

const STORAGE_KEY = 'todo-app-data-v2';

const priorityConfig = {
    high: { label: '高', color: 'text-red-500 bg-red-50 border-red-200', icon: Flame },
    medium: { label: '中', color: 'text-amber-500 bg-amber-50 border-amber-200', icon: Coffee },
    low: { label: '低', color: 'text-emerald-500 bg-emerald-50 border-emerald-200', icon: Leaf },
};

const TodoPage: React.FC = () => {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');
    const editInputRef = useRef<HTMLInputElement>(null);

    // 从本地存储加载数据
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed)) {
                    // 兼容旧数据：没有 priority 的默认为 medium
                    const migrated = parsed.map((t: Todo) => ({
                        ...t,
                        priority: t.priority || 'medium',
                    }));
                    setTodos(migrated);
                }
            }
        } catch {
            setTodos([]);
        }
    }, []);

    // 保存到本地存储
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }, [todos]);

    // 编辑模式下自动聚焦
    useEffect(() => {
        if (editingId && editInputRef.current) {
            editInputRef.current.focus();
            editInputRef.current.select();
        }
    }, [editingId]);

    const addTodo = useCallback(() => {
        const text = inputValue.trim();
        if (!text) {
            toast.error('请输入任务内容');
            return;
        }
        const newTodo: Todo = {
            id: Date.now().toString(),
            text,
            completed: false,
            priority,
            createdAt: Date.now(),
        };
        setTodos(prev => [newTodo, ...prev]);
        setInputValue('');
        setPriority('medium');
        toast.success('任务已添加');
    }, [inputValue, priority]);

    const toggleTodo = useCallback((id: string) => {
        setTodos(prev =>
            prev.map(todo =>
                todo.id === id ? { ...todo, completed: !todo.completed } : todo
            )
        );
    }, []);

    const deleteTodo = useCallback((id: string) => {
        setTodos(prev => prev.filter(todo => todo.id !== id));
        toast.success('任务已删除');
    }, []);

    const startEdit = useCallback((todo: Todo) => {
        setEditingId(todo.id);
        setEditValue(todo.text);
    }, []);

    const saveEdit = useCallback(() => {
        const text = editValue.trim();
        if (!text) {
            toast.error('任务内容不能为空');
            return;
        }
        setTodos(prev =>
            prev.map(todo =>
                todo.id === editingId ? { ...todo, text } : todo
            )
        );
        setEditingId(null);
        setEditValue('');
        toast.success('任务已更新');
    }, [editingId, editValue]);

    const cancelEdit = useCallback(() => {
        setEditingId(null);
        setEditValue('');
    }, []);

    const handleEditKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            saveEdit();
        } else if (e.key === 'Escape') {
            cancelEdit();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    };

    const completedCount = todos.filter(t => t.completed).length;
    const pendingCount = todos.filter(t => !t.completed).length;

    const clearCompleted = useCallback(() => {
        setTodos(prev => prev.filter(todo => !todo.completed));
        toast.success('已清空所有已完成任务');
    }, []);

    const clearAll = useCallback(() => {
        setTodos([]);
        toast.success('已清空所有任务');
    }, []);

    const getPriorityIcon = (p: 'high' | 'medium' | 'low') => {
        const Icon = priorityConfig[p].icon;
        return <Icon className="w-3 h-3" />;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50/60 to-purple-50/80 flex items-start justify-center px-4 py-8 md:py-16">
            <div className="w-full max-w-lg">
                {/* 头部区域 */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
                        <ClipboardList className="w-8 h-8 text-primary" />
                        <Sparkles className="w-5 h-5 text-primary/70 -ml-2 mt-4" />
                    </div>
                    <h1 className="text-3xl font-bold gradient-text mb-2">我的待办清单</h1>
                    <p className="text-muted-foreground text-sm">管理你的日常任务，保持高效</p>
                </div>

                {/* 输入区域 */}
                <Card className="mb-6 shadow-card border-border/50">
                    <CardContent className="p-4">
                        <div className="flex gap-3">
                            <Input
                                value={inputValue}
                                onChange={e => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="今天要做什么？"
                                className="flex-1 h-11 px-4 rounded-lg border-border/60 bg-background focus-visible:ring-primary/30"
                            />
                            <Select
                                value={priority}
                                onValueChange={(v: 'high' | 'medium' | 'low') => setPriority(v)}
                            >
                                <SelectTrigger className="w-[90px] h-11 rounded-lg border-border/60 bg-background shrink-0">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="high">
                    <span className="flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-red-500" />
                      高
                    </span>
                                    </SelectItem>
                                    <SelectItem value="medium">
                    <span className="flex items-center gap-1.5">
                      <Coffee className="w-3.5 h-3.5 text-amber-500" />
                      中
                    </span>
                                    </SelectItem>
                                    <SelectItem value="low">
                    <span className="flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-emerald-500" />
                      低
                    </span>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Button
                                onClick={addTodo}
                                className="h-11 px-5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-medium shrink-0"
                            >
                                <Plus className="w-4 h-4 mr-1.5" />
                                添加任务
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* 统计区域 */}
                <div className="flex gap-3 mb-4">
                    <div className="flex-1 rounded-xl bg-white/80 px-4 py-3 text-center shadow-sm backdrop-blur-sm">
                        <p className="text-2xl font-bold text-primary">{pendingCount}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">待完成</p>
                    </div>
                    <div className="flex-1 rounded-xl bg-white/80 px-4 py-3 text-center shadow-sm backdrop-blur-sm">
                        <p className="text-2xl font-bold text-primary">{completedCount}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">已完成</p>
                    </div>
                    <div className="flex-1 rounded-xl bg-white/80 px-4 py-3 text-center shadow-sm backdrop-blur-sm">
                        <p className="text-2xl font-bold text-primary">{todos.length}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">全部</p>
                    </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex justify-end gap-2 mb-4">
                    {completedCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearCompleted}
                            className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                        >
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                            清空已完成
                        </Button>
                    )}
                    {todos.length > 0 && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                                >
                                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                                    全部清空
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                                <AlertDialogHeader>
                                    <AlertDialogTitle>确认清空所有任务？</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        这将删除全部 {todos.length} 个任务，此操作无法撤销。
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>取消</AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={clearAll}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                        确认清空
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </div>

                {/* 任务列表 */}
                <div className="space-y-2">
                    {todos.length === 0 ? (
                        <Card className="shadow-card border-border/50 border-dashed">
                            <CardContent className="p-12 text-center">
                                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4 animate-fade-in">
                                    <ClipboardList className="w-7 h-7 text-primary" />
                                </div>
                                <p className="text-foreground font-medium mb-1">还没有任务哦</p>
                                <p className="text-muted-foreground text-sm">在上方输入框添加你的第一个任务吧~</p>
                            </CardContent>
                        </Card>
                    ) : (
                        todos.map(todo => (
                            <Card
                                key={todo.id}
                                className="shadow-card border-border/50 transition-all duration-200 hover:shadow-hover group"
                            >
                                <CardContent className="p-3 flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => toggleTodo(todo.id)}
                                        className="shrink-0 transition-transform duration-150 active:scale-95"
                                        aria-label={todo.completed ? '标记为未完成' : '标记为已完成'}
                                    >
                                        {todo.completed ? (
                                            <CheckCircle2 className="w-5 h-5 text-primary" />
                                        ) : (
                                            <Circle className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
                                        )}
                                    </button>

                                    {/* 优先级标签 */}
                                    <span
                                        className={`shrink-0 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[11px] font-medium border ${priorityConfig[todo.priority].color}`}
                                    >
                    {getPriorityIcon(todo.priority)}
                                        {priorityConfig[todo.priority].label}
                  </span>

                                    {/* 任务文本 / 编辑输入框 */}
                                    {editingId === todo.id ? (
                                        <div className="flex-1 min-w-0 flex items-center gap-2">
                                            <Input
                                                ref={editInputRef}
                                                value={editValue}
                                                onChange={e => setEditValue(e.target.value)}
                                                onKeyDown={handleEditKeyDown}
                                                className="h-8 px-2 text-sm rounded-md"
                                            />
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={saveEdit}
                                                className="h-7 w-7 rounded-md text-primary hover:bg-primary/10 shrink-0"
                                            >
                                                <Check className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={cancelEdit}
                                                className="h-7 w-7 rounded-md text-muted-foreground hover:bg-muted shrink-0"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <span
                                            className={`flex-1 min-w-0 text-sm leading-relaxed transition-all duration-200 ${
                                                todo.completed
                                                    ? 'line-through text-muted-foreground'
                                                    : 'text-foreground'
                                            }`}
                                        >
                      {todo.text}
                    </span>
                                    )}

                                    {/* 编辑按钮 */}
                                    {editingId !== todo.id && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => startEdit(todo)}
                                            className="shrink-0 h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                            aria-label="编辑任务"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                        </Button>
                                    )}

                                    {/* 删除按钮 */}
                                    {editingId !== todo.id && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => deleteTodo(todo.id)}
                                            className="shrink-0 h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                            aria-label="删除任务"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                {/* 底部提示 */}
                {todos.length > 0 && (
                    <p className="text-center text-xs text-muted-foreground mt-6">
                        点击圆圈标记完成 · 点击铅笔编辑 · 数据自动保存到本地
                    </p>
                )}
            </div>
        </div>
    );
};

export default TodoPage;