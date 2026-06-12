'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  MoreHorizontal,
  Edit3,
  Send,
  Copy,
  Trash2,
  FileText,
  Image,
  Video,
  PenTool,
  Layout,
  Filter,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  mockContentItems,
  channelLabels,
  channelColors,
  statusLabels,
  statusColors,
  typeLabels,
  typeColors,
  type ContentListItem,
  type ContentStatus,
  type ContentType,
  type ContentChannel,
} from '@/lib/mock-data';

const typeIcons: Record<ContentType, React.ComponentType<{ className?: string }>> = {
  COPYWRITING: PenTool,
  IMAGE: Image,
  VIDEO: Video,
  ARTICLE: FileText,
  POSTER: Layout,
};

const PAGE_SIZE = 8;

interface ContentListProps {
  onNewContent?: () => void;
  onEditContent?: (id: string) => void;
  onPublishContent?: (id: string) => void;
}

export function ContentList({ onNewContent, onEditContent, onPublishContent }: ContentListProps) {
  const [items, setItems] = useState<ContentListItem[]>(mockContentItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<ContentType | ''>('');
  const [filterStatus, setFilterStatus] = useState<ContentStatus | ''>('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some((t) => t.includes(searchQuery));
      const matchesType = !filterType || item.type === filterType;
      const matchesStatus = !filterStatus || item.status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [items, searchQuery, filterType, filterStatus]);

  const totalPages = Math.ceil(filteredItems.length / PAGE_SIZE);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === paginatedItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedItems.map((i) => i.id)));
    }
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleBulkDelete = () => {
    setItems((prev) => prev.filter((i) => !selectedIds.has(i.id)));
    setSelectedIds(new Set());
  };

  const handleBulkPublish = () => {
    setItems((prev) =>
      prev.map((i) =>
        selectedIds.has(i.id) && (i.status === 'APPROVED' || i.status === 'DRAFT')
          ? { ...i, status: 'PUBLISHED' as ContentStatus }
          : i
      )
    );
    setSelectedIds(new Set());
  };

  const handleCopy = (item: ContentListItem) => {
    const newItem: ContentListItem = {
      ...item,
      id: `content-copy-${Date.now()}`,
      title: `${item.title} (副本)`,
      status: 'DRAFT',
      createdAt: new Date().toLocaleString('zh-CN'),
      updatedAt: new Date().toLocaleString('zh-CN'),
    };
    setItems((prev) => [newItem, ...prev]);
  };

  const handleStatusChange = (id: string, status: ContentStatus) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status } : i))
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterType('');
    setFilterStatus('');
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || filterType || filterStatus;

  return (
    <div className="space-y-4">
      {/* 搜索和筛选栏 */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="搜索内容标题、标签..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-8"
          />
        </div>
        <Button
          variant={showFilters ? 'default' : 'outline'}
          size="default"
          className="gap-1.5"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="size-3.5" />
          筛选
        </Button>
        <Button className="gap-1.5" onClick={onNewContent}>
          <Plus className="size-3.5" />
          新建内容
        </Button>
      </div>

      {/* 筛选条件 */}
      {showFilters && (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">类型:</span>
            <div className="flex gap-1">
              <button
                className={cn(
                  'rounded-md px-2 py-0.5 text-xs transition-colors',
                  !filterType
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                )}
                onClick={() => { setFilterType(''); setCurrentPage(1); }}
              >
                全部
              </button>
              {(Object.keys(typeLabels) as ContentType[]).map((type) => (
                <button
                  key={type}
                  className={cn(
                    'rounded-md px-2 py-0.5 text-xs transition-colors',
                    filterType === type
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  )}
                  onClick={() => { setFilterType(type); setCurrentPage(1); }}
                >
                  {typeLabels[type]}
                </button>
              ))}
            </div>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">状态:</span>
            <div className="flex gap-1">
              <button
                className={cn(
                  'rounded-md px-2 py-0.5 text-xs transition-colors',
                  !filterStatus
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                )}
                onClick={() => { setFilterStatus(''); setCurrentPage(1); }}
              >
                全部
              </button>
              {(Object.keys(statusLabels) as ContentStatus[]).map((status) => (
                <button
                  key={status}
                  className={cn(
                    'rounded-md px-2 py-0.5 text-xs transition-colors',
                    filterStatus === status
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  )}
                  onClick={() => { setFilterStatus(status); setCurrentPage(1); }}
                >
                  {statusLabels[status]}
                </button>
              ))}
            </div>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" size="xs" className="gap-1" onClick={clearFilters}>
              <X className="size-3" />
              清除筛选
            </Button>
          )}
        </div>
      )}

      {/* 批量操作栏 */}
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 rounded-lg border bg-primary/5 px-4 py-2">
          <span className="text-sm font-medium">
            已选择 {selectedIds.size} 项
          </span>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleBulkPublish}>
            <Send className="size-3.5" />
            批量发布
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:bg-destructive/10" onClick={handleBulkDelete}>
            <Trash2 className="size-3.5" />
            批量删除
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
            取消选择
          </Button>
        </div>
      )}

      {/* 内容表格 */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <input
                    type="checkbox"
                    checked={
                      paginatedItems.length > 0 &&
                      selectedIds.size === paginatedItems.length
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-border"
                  />
                </TableHead>
                <TableHead>标题</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>渠道</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="w-10">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    暂无内容
                  </TableCell>
                </TableRow>
              ) : (
                paginatedItems.map((item) => {
                  const TypeIcon = typeIcons[item.type];
                  return (
                    <TableRow
                      key={item.id}
                      className={cn(
                        selectedIds.has(item.id) && 'bg-muted/50'
                      )}
                    >
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(item.id)}
                          onChange={() => toggleSelect(item.id)}
                          className="rounded border-border"
                        />
                      </TableCell>
                      <TableCell>
                        <button
                          className="flex items-center gap-2 text-left font-medium hover:text-primary"
                          onClick={() => onEditContent?.(item.id)}
                        >
                          <TypeIcon className="size-4 shrink-0 text-muted-foreground" />
                          <span className="max-w-[240px] truncate">{item.title}</span>
                        </button>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                            typeColors[item.type]
                          )}
                        >
                          {typeLabels[item.type]}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                            statusColors[item.status]
                          )}
                        >
                          {statusLabels[item.status]}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {item.channels.map((ch) => (
                            <Badge key={ch} variant="outline" className="text-[10px]">
                              {channelLabels[ch]}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.createdAt}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" size="icon-xs">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEditContent?.(item.id)}>
                              <Edit3 className="mr-1.5 size-3.5" />
                              编辑
                            </DropdownMenuItem>
                            {(item.status === 'APPROVED' || item.status === 'DRAFT') && (
                              <DropdownMenuItem onClick={() => onPublishContent?.(item.id)}>
                                <Send className="mr-1.5 size-3.5" />
                                发布
                              </DropdownMenuItem>
                            )}
                            {item.status === 'DRAFT' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'REVIEWING')}>
                                <Send className="mr-1.5 size-3.5" />
                                提交审核
                              </DropdownMenuItem>
                            )}
                            {item.status === 'REVIEWING' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'APPROVED')}>
                                <Send className="mr-1.5 size-3.5" />
                                审核通过
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => handleCopy(item)}>
                              <Copy className="mr-1.5 size-3.5" />
                              复制
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => handleDelete(item.id)}
                            >
                              <Trash2 className="mr-1.5 size-3.5" />
                              删除
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            共 {filteredItems.length} 条，第 {currentPage}/{totalPages} 页
          </span>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              上一页
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              下一页
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
