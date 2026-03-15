import { useState } from 'react';
import { X, Calendar, Image, Video, MapPin, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { FilterOptions } from '@/types/photo';

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  photoCount: number;
}

export function FilterPanel({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
  photoCount,
}: FilterPanelProps) {
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

  const handleApply = () => {
    onFiltersChange(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: FilterOptions = {
      timeRange: 'all',
      type: 'all',
    };
    setLocalFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            <span>筛选照片</span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-8">
          {/* 时间范围 */}
          <div className="space-y-3">
            <Label className="text-base font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              时间范围
            </Label>
            <RadioGroup
              value={localFilters.timeRange}
              onValueChange={(value) =>
                setLocalFilters((prev) => ({
                  ...prev,
                  timeRange: value as FilterOptions['timeRange'],
                }))
              }
              className="grid grid-cols-2 gap-2"
            >
              {[
                { value: 'all', label: '全部' },
                { value: 'year', label: '近一年' },
                { value: '2024', label: '2024年' },
                { value: '2023', label: '2023年' },
              ].map((option) => (
                <div key={option.value}>
                  <RadioGroupItem
                    value={option.value}
                    id={`time-${option.value}`}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={`time-${option.value}`}
                    className="flex items-center justify-center px-4 py-3 border rounded-lg cursor-pointer transition-all peer-data-[state=checked]:bg-black peer-data-[state=checked]:text-white peer-data-[state=checked]:border-black hover:bg-gray-50"
                  >
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            {/* 自定义日期范围 */}
            {localFilters.timeRange === 'custom' && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <Label className="text-xs text-gray-500 mb-1 block">开始日期</Label>
                  <input
                    type="date"
                    value={localFilters.customStartDate || ''}
                    onChange={(e) =>
                      setLocalFilters((prev) => ({
                        ...prev,
                        customStartDate: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-500 mb-1 block">结束日期</Label>
                  <input
                    type="date"
                    value={localFilters.customEndDate || ''}
                    onChange={(e) =>
                      setLocalFilters((prev) => ({
                        ...prev,
                        customEndDate: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 照片类型 */}
          <div className="space-y-3">
            <Label className="text-base font-medium flex items-center gap-2">
              <Image className="w-4 h-4" />
              照片类型
            </Label>
            <RadioGroup
              value={localFilters.type}
              onValueChange={(value) =>
                setLocalFilters((prev) => ({
                  ...prev,
                  type: value as FilterOptions['type'],
                }))
              }
              className="grid grid-cols-3 gap-2"
            >
              {[
                { value: 'all', label: '全部', icon: Image },
                { value: 'photo', label: '仅照片', icon: Image },
                { value: 'video', label: '仅视频', icon: Video },
              ].map((option) => (
                <div key={option.value}>
                  <RadioGroupItem
                    value={option.value}
                    id={`type-${option.value}`}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={`type-${option.value}`}
                    className="flex flex-col items-center gap-2 px-4 py-3 border rounded-lg cursor-pointer transition-all peer-data-[state=checked]:bg-black peer-data-[state=checked]:text-white peer-data-[state=checked]:border-black hover:bg-gray-50"
                  >
                    <option.icon className="w-5 h-5" />
                    <span className="text-sm">{option.label}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* 地点筛选（简化版） */}
          <div className="space-y-3">
            <Label className="text-base font-medium flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              地点
            </Label>
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <Globe className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-600">显示所有地点的照片</span>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500">
              共 {photoCount} 张照片符合条件
            </span>
            <Button variant="ghost" size="sm" onClick={handleReset}>
              重置筛选
            </Button>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              取消
            </Button>
            <Button className="flex-1 bg-black hover:bg-gray-800" onClick={handleApply}>
              应用筛选
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
