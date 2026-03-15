import { useRef, useState, useCallback } from 'react';
import { Camera, Upload, X, MapPin, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import type { Photo, LocationInfo } from '@/types/photo';
import exifr from 'exifr';

interface PhotoImportProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (photos: Photo[]) => void;
}

interface PendingPhoto {
  file: File;
  preview: string;
  location?: LocationInfo;
  hasLocation: boolean;
}

export function PhotoImport({ isOpen, onClose, onImport }: PhotoImportProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

  // 处理文件选择
  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsProcessing(true);
    setProgress(0);

    const pending: PendingPhoto[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // 创建预览
      const preview = URL.createObjectURL(file);
      
      // 尝试读取EXIF数据
      let location: LocationInfo | undefined;
      let hasLocation = false;

      try {
        const exifData = await exifr.parse(file);
        if (exifData?.latitude && exifData?.longitude) {
          location = {
            lat: exifData.latitude,
            lng: exifData.longitude,
          };
          hasLocation = true;
        }
      } catch (error) {
        console.log('No EXIF data found for:', file.name);
      }

      pending.push({
        file,
        preview,
        location,
        hasLocation,
      });

      setProgress(Math.round(((i + 1) / files.length) * 50));
    }

    setPendingPhotos(pending);
    setIsProcessing(false);
    setProgress(0);
  }, []);

  // 手动设置位置
  const setLocation = useCallback((index: number, location: LocationInfo) => {
    setPendingPhotos((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        location,
        hasLocation: true,
      };
      return updated;
    });
  }, []);

  // 移除照片
  const removePhoto = useCallback((index: number) => {
    setPendingPhotos((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  }, []);

  // 确认导入
  const handleImport = useCallback(async () => {
    if (pendingPhotos.length === 0) return;

    setIsProcessing(true);
    const importedPhotos: Photo[] = [];

    for (let i = 0; i < pendingPhotos.length; i++) {
      const pending = pendingPhotos[i];
      
      // 创建Photo对象
      const photo: Photo = {
        id: `photo_${Date.now()}_${i}`,
        url: pending.preview,
        thumbnail: pending.preview,
        type: pending.file.type.startsWith('video/') ? 'video' : 'photo',
        timestamp: Date.now(),
        date: new Date().toISOString(),
        location: pending.location,
        description: '',
        tags: [],
        width: 800,
        height: 600,
        fileName: pending.file.name,
        fileSize: pending.file.size,
        isHidden: false,
      };

      importedPhotos.push(photo);
      setProgress(Math.round(((i + 1) / pendingPhotos.length) * 100));
    }

    onImport(importedPhotos);
    
    // 清理
    pendingPhotos.forEach((p) => URL.revokeObjectURL(p.preview));
    setPendingPhotos([]);
    setIsProcessing(false);
    setProgress(0);
    onClose();
  }, [pendingPhotos, onImport, onClose]);

  // 取消导入
  const handleCancel = useCallback(() => {
    pendingPhotos.forEach((p) => URL.revokeObjectURL(p.preview));
    setPendingPhotos([]);
    setIsProcessing(false);
    setProgress(0);
    onClose();
  }, [pendingPhotos, onClose]);

  // 需要设置位置的照片数量
  const needLocationCount = pendingPhotos.filter((p) => !p.hasLocation).length;

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            导入照片
          </DialogTitle>
        </DialogHeader>

        {pendingPhotos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-6">
            <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
              <Camera className="w-10 h-10 text-gray-400" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-lg font-medium">选择照片导入</p>
              <p className="text-sm text-gray-500">
                支持 JPG、PNG、HEIC 格式，会自动读取位置信息
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              className="bg-black hover:bg-gray-800"
            >
              <ImageIcon className="w-4 h-4 mr-2" />
              选择文件
            </Button>
          </div>
        ) : (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* 进度条 */}
            {isProcessing && (
              <div className="mb-4 space-y-2">
                <p className="text-sm text-gray-500">
                  {progress < 50 ? '正在读取照片信息...' : '正在导入...'}
                </p>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            {/* 统计信息 */}
            <div className="flex items-center justify-between mb-4 px-1">
              <span className="text-sm text-gray-500">
                共 {pendingPhotos.length} 张照片
              </span>
              {needLocationCount > 0 && (
                <span className="text-sm text-orange-500">
                  {needLocationCount} 张需要设置位置
                </span>
              )}
            </div>

            {/* 照片列表 */}
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-4 gap-3">
                {pendingPhotos.map((photo, index) => (
                  <div
                    key={index}
                    className="relative aspect-square rounded-lg overflow-hidden group"
                  >
                    <img
                      src={photo.preview}
                      alt={`Preview ${index}`}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* 位置状态指示 */}
                    <div
                      className={`absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center ${
                        photo.hasLocation
                          ? 'bg-green-500 text-white'
                          : 'bg-orange-500 text-white'
                      }`}
                    >
                      <MapPin className="w-3 h-3" />
                    </div>

                    {/* 悬停操作 */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      {!photo.hasLocation && (
                        <Button
                          size="sm"
                          variant="secondary"
                          className="text-xs"
                          onClick={() => setSelectedPhotoIndex(index)}
                        >
                          <MapPin className="w-3 h-3 mr-1" />
                          设置位置
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        className="text-xs"
                        onClick={() => removePhoto(index)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 底部按钮 */}
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t">
              <Button variant="outline" onClick={handleCancel}>
                取消
              </Button>
              <Button
                onClick={handleImport}
                disabled={isProcessing || needLocationCount > 0}
                className="bg-black hover:bg-gray-800"
              >
                {isProcessing ? '导入中...' : `导入 ${pendingPhotos.length} 张照片`}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>

      {/* 设置位置对话框 */}
      <Dialog
        open={selectedPhotoIndex !== null}
        onOpenChange={() => setSelectedPhotoIndex(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>设置拍摄位置</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              请在地图上点击选择拍摄位置，或输入城市名称
            </p>
            {/* 简化版：提供几个预设位置 */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: '北京', lat: 39.9042, lng: 116.4074 },
                { name: '上海', lat: 31.2304, lng: 121.4737 },
                { name: '广州', lat: 23.1291, lng: 113.2644 },
                { name: '深圳', lat: 22.5431, lng: 114.0579 },
                { name: '杭州', lat: 30.2741, lng: 120.1551 },
                { name: '成都', lat: 30.5728, lng: 104.0668 },
                { name: '西安', lat: 34.3416, lng: 108.9398 },
                { name: '厦门', lat: 24.4798, lng: 118.0894 },
              ].map((city) => (
                <Button
                  key={city.name}
                  variant="outline"
                  className="justify-start"
                  onClick={() => {
                    if (selectedPhotoIndex !== null) {
                      setLocation(selectedPhotoIndex, {
                        lat: city.lat,
                        lng: city.lng,
                        name: city.name,
                        city: city.name,
                        country: '中国',
                      });
                      setSelectedPhotoIndex(null);
                    }
                  }}
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  {city.name}
                </Button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
