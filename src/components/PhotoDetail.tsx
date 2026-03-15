import { useState, useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, MapPin, Calendar, Tag, Share2, Download, Edit2, Trash2, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { Photo } from '@/types/photo';

interface PhotoDetailProps {
  photo: Photo | null;
  photos: Photo[];
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (photo: Photo) => void;
  onUpdatePhoto: (id: string, updates: Partial<Photo>) => void;
  onDeletePhoto: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

export function PhotoDetail({
  photo,
  photos,
  isOpen,
  onClose,
  onNavigate,
  onUpdatePhoto,
  onDeletePhoto,
  onToggleVisibility,
}: PhotoDetailProps) {
  const [scale, setScale] = useState(1);
  const [isInfoVisible, setIsInfoVisible] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    if (photo) {
      setEditDescription(photo.description || '');
      setScale(1);
    }
  }, [photo]);

  const currentIndex = photo ? photos.findIndex((p) => p.id === photo.id) : -1;

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      onNavigate(photos[currentIndex - 1]);
    }
  }, [currentIndex, photos, onNavigate]);

  const handleNext = useCallback(() => {
    if (currentIndex < photos.length - 1) {
      onNavigate(photos[currentIndex + 1]);
    }
  }, [currentIndex, photos, onNavigate]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          handlePrev();
          break;
        case 'ArrowRight':
          handleNext();
          break;
        case ' ':
          setIsInfoVisible((prev) => !prev);
          break;
      }
    },
    [isOpen, onClose, handlePrev, handleNext]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setScale((prev) => Math.max(0.5, Math.min(3, prev * delta)));
  }, []);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCoordinate = (coord: number, type: 'lat' | 'lng') => {
    const direction = type === 'lat' 
      ? (coord >= 0 ? 'N' : 'S')
      : (coord >= 0 ? 'E' : 'W');
    return `${Math.abs(coord).toFixed(6)}° ${direction}`;
  };

  const handleSaveDescription = () => {
    if (photo) {
      onUpdatePhoto(photo.id, { description: editDescription });
      setIsEditing(false);
    }
  };

  if (!photo) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-full w-full h-full p-0 bg-black/95 border-none">
        {/* 顶部导航栏 */}
        {isInfoVisible && (
          <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-gradient-to-b from-black/60 to-transparent">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={onClose}
            >
              <X className="w-6 h-6" />
            </Button>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={() => setIsEditing(!isEditing)}
              >
                <Edit2 className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
              >
                <Share2 className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
              >
                <Download className="w-5 h-5" />
              </Button>
            </div>
          </div>
        )}

        {/* 照片显示区域 */}
        <div
          className="relative w-full h-full flex items-center justify-center overflow-hidden"
          onWheel={handleWheel}
          onClick={() => setIsInfoVisible((prev) => !prev)}
        >
          {/* 上一张按钮 */}
          {currentIndex > 0 && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 z-40 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
            >
              <ChevronLeft className="w-8 h-8" />
            </Button>
          )}

          {/* 照片 */}
          <img
            src={photo.url}
            alt={photo.description || 'Photo'}
            className="max-w-full max-h-full object-contain transition-transform duration-200"
            style={{ transform: `scale(${scale})` }}
            onClick={(e) => e.stopPropagation()}
          />

          {/* 下一张按钮 */}
          {currentIndex < photos.length - 1 && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 z-40 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
            >
              <ChevronRight className="w-8 h-8" />
            </Button>
          )}
        </div>

        {/* 底部信息面板 */}
        {isInfoVisible && (
          <div className="absolute bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-black/80 to-transparent p-6">
            <div className="max-w-2xl mx-auto">
              {/* 描述 */}
              {isEditing ? (
                <div className="mb-4 space-y-2">
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full bg-white/10 text-white rounded-lg p-3 resize-none"
                    rows={2}
                    placeholder="添加描述..."
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={handleSaveDescription}
                    >
                      保存
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-white"
                      onClick={() => setIsEditing(false)}
                    >
                      取消
                    </Button>
                  </div>
                </div>
              ) : (
                photo.description && (
                  <p className="text-white text-lg mb-3">{photo.description}</p>
                )
              )}

              {/* 元信息 */}
              <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(photo.timestamp)}</span>
                </div>
                
                {photo.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>
                      {photo.location.name || photo.location.city || '未知地点'}
                    </span>
                  </div>
                )}

                {photo.location && (
                  <div className="flex items-center gap-1 text-white/60">
                    <span>
                      {formatCoordinate(photo.location.lat, 'lat')},{' '}
                      {formatCoordinate(photo.location.lng, 'lng')}
                    </span>
                  </div>
                )}
              </div>

              {/* 标签 */}
              {photo.tags && photo.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {photo.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="bg-white/20 text-white border-none"
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* 操作按钮 */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-white/20">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white/80 hover:text-white hover:bg-white/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleVisibility(photo.id);
                  }}
                >
                  <EyeOff className="w-4 h-4 mr-2" />
                  {photo.isHidden ? '显示' : '隐藏'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePhoto(photo.id);
                    onClose();
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  删除
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* 页码指示器 */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50">
          <span className="text-white/60 text-sm">
            {currentIndex + 1} / {photos.length}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
