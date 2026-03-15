import { useState, useMemo } from 'react';
import { Calendar, MapPin, Grid, List, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import type { Photo, FilterOptions } from '@/types/photo';

interface GalleryViewProps {
  photos: Photo[];
  onPhotoClick: (photo: Photo) => void;
  filterOptions: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
}

type ViewMode = 'grid' | 'list';
type SortMode = 'date' | 'location';

export function GalleryView({
  photos,
  onPhotoClick,
  filterOptions,
}: GalleryViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortMode, setSortMode] = useState<SortMode>('date');
  const [selectedPhotos, setSelectedPhotos] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  // 筛选并排序照片
  const filteredPhotos = useMemo(() => {
    let result = [...photos];

    // 类型筛选
    if (filterOptions.type !== 'all') {
      result = result.filter((p) => p.type === filterOptions.type);
    }

    // 时间筛选
    const now = new Date();
    result = result.filter((p) => {
      const photoDate = new Date(p.timestamp);

      switch (filterOptions.timeRange) {
        case 'year':
          const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          return photoDate >= oneYearAgo;
        case '2024':
          return photoDate.getFullYear() === 2024;
        case '2023':
          return photoDate.getFullYear() === 2023;
        case 'custom':
          if (filterOptions.customStartDate && filterOptions.customEndDate) {
            const start = new Date(filterOptions.customStartDate);
            const end = new Date(filterOptions.customEndDate);
            return photoDate >= start && photoDate <= end;
          }
          return true;
        default:
          return true;
      }
    });

    // 排序
    if (sortMode === 'date') {
      result.sort((a, b) => b.timestamp - a.timestamp);
    } else {
      // 按地点排序
      result.sort((a, b) => {
        const locA = a.location?.city || '';
        const locB = b.location?.city || '';
        return locA.localeCompare(locB);
      });
    }

    return result;
  }, [photos, filterOptions, sortMode]);

  // 按日期分组
  const groupedByDate = useMemo(() => {
    const groups: Record<string, Photo[]> = {};
    
    filteredPhotos.forEach((photo) => {
      const date = new Date(photo.timestamp);
      const key = date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
      });
      
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(photo);
    });

    return groups;
  }, [filteredPhotos]);

  // 切换选择
  const toggleSelection = (photoId: string) => {
    setSelectedPhotos((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(photoId)) {
        newSet.delete(photoId);
      } else {
        newSet.add(photoId);
      }
      return newSet;
    });
  };

  // 长按进入选择模式
  const handleLongPress = (photoId: string) => {
    if (!isSelectionMode) {
      setIsSelectionMode(true);
      toggleSelection(photoId);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* 工具栏 */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">
            {filteredPhotos.length} 张照片
          </span>
          {selectedPhotos.size > 0 && (
            <Badge variant="secondary">
              已选择 {selectedPhotos.size} 张
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {/* 排序切换 */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSortMode(sortMode === 'date' ? 'location' : 'date')}
          >
            {sortMode === 'date' ? (
              <Calendar className="w-4 h-4 mr-1" />
            ) : (
              <MapPin className="w-4 h-4 mr-1" />
            )}
            {sortMode === 'date' ? '按日期' : '按地点'}
          </Button>

          {/* 视图切换 */}
          <div className="flex border rounded-lg overflow-hidden">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              className="rounded-none"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              className="rounded-none"
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* 照片列表 */}
      <ScrollArea className="flex-1">
        {viewMode === 'grid' ? (
          // 网格视图
          <div className="p-4">
            {Object.entries(groupedByDate).map(([dateKey, datePhotos]) => (
              <div key={dateKey} className="mb-6">
                <h3 className="text-sm font-medium text-gray-500 mb-3 sticky top-0 bg-white py-2">
                  {dateKey} · {datePhotos.length} 张
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1">
                  {datePhotos.map((photo) => (
                    <button
                      key={photo.id}
                      onClick={() => {
                        if (isSelectionMode) {
                          toggleSelection(photo.id);
                        } else {
                          onPhotoClick(photo);
                        }
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        handleLongPress(photo.id);
                      }}
                      onTouchStart={() => {
                        const timer = setTimeout(() => {
                          handleLongPress(photo.id);
                        }, 500);
                        return () => clearTimeout(timer);
                      }}
                      className={`relative aspect-square overflow-hidden group ${
                        selectedPhotos.has(photo.id)
                          ? 'ring-2 ring-blue-500'
                          : ''
                      }`}
                    >
                      <img
                        src={photo.thumbnail}
                        alt={photo.description || 'Photo'}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      
                      {/* 视频标记 */}
                      {photo.type === 'video' && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <div className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center">
                            <div className="w-0 h-0 border-t-4 border-t-transparent border-l-6 border-l-black border-b-4 border-b-transparent ml-0.5" />
                          </div>
                        </div>
                      )}

                      {/* 地点标记 */}
                      {photo.location && (
                        <div className="absolute bottom-1 left-1 right-1 text-xs text-white bg-black/50 px-1.5 py-0.5 rounded truncate opacity-0 group-hover:opacity-100 transition-opacity">
                          {photo.location.name || photo.location.city}
                        </div>
                      )}

                      {/* 选择标记 */}
                      {isSelectionMode && (
                        <div
                          className={`absolute top-2 right-2 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selectedPhotos.has(photo.id)
                              ? 'bg-blue-500 border-blue-500'
                              : 'bg-white/50 border-white'
                          }`}
                        >
                          {selectedPhotos.has(photo.id) && (
                            <span className="text-white text-xs">✓</span>
                          )}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          // 列表视图
          <div className="divide-y">
            {filteredPhotos.map((photo) => (
              <button
                key={photo.id}
                onClick={() => {
                  if (isSelectionMode) {
                    toggleSelection(photo.id);
                  } else {
                    onPhotoClick(photo);
                  }
                }}
                className={`w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors ${
                  selectedPhotos.has(photo.id) ? 'bg-blue-50' : ''
                }`}
              >
                <img
                  src={photo.thumbnail}
                  alt={photo.description || 'Photo'}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div className="flex-1 text-left">
                  <p className="font-medium">
                    {photo.description || '无描述'}
                  </p>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                    <span>{formatDate(photo.timestamp)}</span>
                    {photo.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {photo.location.name || photo.location.city}
                      </span>
                    )}
                  </div>
                  {photo.tags && photo.tags.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {photo.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {photo.tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{photo.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
                {isSelectionMode && (
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedPhotos.has(photo.id)
                        ? 'bg-blue-500 border-blue-500'
                        : 'border-gray-300'
                    }`}
                  >
                    {selectedPhotos.has(photo.id) && (
                      <span className="text-white text-sm">✓</span>
                    )}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {filteredPhotos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Filter className="w-12 h-12 mb-4" />
            <p>没有找到符合条件的照片</p>
          </div>
        )}
      </ScrollArea>

      {/* 选择模式工具栏 */}
      {isSelectionMode && (
        <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setIsSelectionMode(false);
              setSelectedPhotos(new Set());
            }}
          >
            取消
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedPhotos(new Set(filteredPhotos.map((p) => p.id)))}
            >
              全选
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={selectedPhotos.size === 0}
            >
              删除 ({selectedPhotos.size})
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
