import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Calendar, Tag, Edit2, Trash2, EyeOff, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Photo, PhotoGroup } from '@/types/photo';

interface PhotoPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  photoGroup: PhotoGroup | null;
  onPhotoClick: (photo: Photo) => void;
  onUpdatePhoto: (id: string, updates: Partial<Photo>) => void;
  onDeletePhoto: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

export function PhotoPreview({
  isOpen,
  onClose,
  photoGroup,
  onPhotoClick,
  onUpdatePhoto,
  onDeletePhoto,
  onToggleVisibility,
}: PhotoPreviewProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);
  const [editDescription, setEditDescription] = useState('');
  const [editTags, setEditTags] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedPhotoIndex(0);
    }
  }, [isOpen, photoGroup]);

  if (!photoGroup) return null;

  const photos = photoGroup.photos;
  const selectedPhoto = photos[selectedPhotoIndex];

  const handlePrev = () => {
    setSelectedPhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNext = () => {
    setSelectedPhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const handleEdit = (photo: Photo) => {
    setEditingPhoto(photo);
    setEditDescription(photo.description || '');
    setEditTags(photo.tags?.join(', ') || '');
    setIsDetailOpen(true);
  };

  const handleSaveEdit = () => {
    if (editingPhoto) {
      onUpdatePhoto(editingPhoto.id, {
        description: editDescription,
        tags: editTags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      setIsDetailOpen(false);
      setEditingPhoto(null);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCoordinate = (coord: number, type: 'lat' | 'lng') => {
    const direction = type === 'lat' 
      ? (coord >= 0 ? 'N' : 'S')
      : (coord >= 0 ? 'E' : 'W');
    return `${Math.abs(coord).toFixed(4)}° ${direction}`;
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent side="bottom" className="h-[50vh] sm:h-[45vh] p-0">
          <SheetHeader className="px-4 py-3 border-b">
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle className="text-lg flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  {photoGroup.location?.name || '未知地点'}
                </SheetTitle>
                <p className="text-sm text-gray-500 mt-1">
                  {photoGroup.count} 张照片 · {photoGroup.location?.city || ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {photos.length > 1 && (
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={handlePrev}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span>{selectedPhotoIndex + 1} / {photos.length}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={handleNext}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </SheetHeader>

          <div className="flex flex-col h-[calc(100%-80px)]">
            {/* 当前选中照片预览 */}
            {selectedPhoto && (
              <div className="relative h-48 bg-gray-100 flex-shrink-0">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.description || 'Photo'}
                  className="w-full h-full object-contain"
                />
                <div className="absolute bottom-2 right-2 flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-white/90"
                    onClick={() => handleEdit(selectedPhoto)}
                  >
                    <Edit2 className="w-4 h-4 mr-1" />
                    编辑
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-white/90"
                    onClick={() => onPhotoClick(selectedPhoto)}
                  >
                    <Info className="w-4 h-4 mr-1" />
                    详情
                  </Button>
                </div>
              </div>
            )}

            {/* 照片列表 */}
            <ScrollArea className="flex-1 p-4">
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {photos.map((photo, index) => (
                  <button
                    key={photo.id}
                    onClick={() => setSelectedPhotoIndex(index)}
                    className={`relative aspect-square rounded-lg overflow-hidden transition-all ${
                      index === selectedPhotoIndex
                        ? 'ring-2 ring-blue-500 ring-offset-2'
                        : 'hover:opacity-80'
                    }`}
                  >
                    <img
                      src={photo.thumbnail}
                      alt={photo.description || 'Photo'}
                      className="w-full h-full object-cover"
                    />
                    {photo.type === 'video' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center">
                          <div className="w-0 h-0 border-t-4 border-t-transparent border-l-6 border-l-black border-b-4 border-b-transparent ml-0.5" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        </SheetContent>
      </Sheet>

      {/* 编辑对话框 */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑照片信息</DialogTitle>
          </DialogHeader>

          {editingPhoto && (
            <div className="space-y-4">
              {/* 照片预览 */}
              <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                <img
                  src={editingPhoto.url}
                  alt="Preview"
                  className="w-full h-full object-contain"
                />
              </div>

              {/* 拍摄信息 */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(editingPhoto.timestamp)}</span>
                </div>
                {editingPhoto.location && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>
                      {formatCoordinate(editingPhoto.location.lat, 'lat')},{' '}
                      {formatCoordinate(editingPhoto.location.lng, 'lng')}
                    </span>
                  </div>
                )}
              </div>

              {/* 描述 */}
              <div className="space-y-2">
                <label className="text-sm font-medium">描述</label>
                <Textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="添加照片描述..."
                  rows={3}
                />
              </div>

              {/* 标签 */}
              <div className="space-y-2">
                <label className="text-sm font-medium">标签</label>
                <Input
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  placeholder="用逗号分隔标签..."
                />
                <p className="text-xs text-gray-500">用逗号分隔多个标签</p>
              </div>

              {/* 现有标签 */}
              {editingPhoto.tags && editingPhoto.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {editingPhoto.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* 操作按钮 */}
              <div className="flex flex-col gap-2 pt-4 border-t">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => onToggleVisibility(editingPhoto.id)}
                  >
                    <EyeOff className="w-4 h-4 mr-2" />
                    {editingPhoto.isHidden ? '显示' : '隐藏'}
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => {
                      onDeletePhoto(editingPhoto.id);
                      setIsDetailOpen(false);
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    删除
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setIsDetailOpen(false)}>
                    取消
                  </Button>
                  <Button className="flex-1 bg-black hover:bg-gray-800" onClick={handleSaveEdit}>
                    保存
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
