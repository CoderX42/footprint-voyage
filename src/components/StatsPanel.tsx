import { X, MapPin, Image, Video, Globe, Calendar, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Photo } from '@/types/photo';

interface StatsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  photos: Photo[];
}

export function StatsPanel({ isOpen, onClose, photos }: StatsPanelProps) {
  const visiblePhotos = photos.filter((p) => !p.isHidden);

  // 计算统计数据
  const stats = {
    total: visiblePhotos.length,
    photos: visiblePhotos.filter((p) => p.type === 'photo').length,
    videos: visiblePhotos.filter((p) => p.type === 'video').length,
    withLocation: visiblePhotos.filter((p) => p.location).length,
  };

  // 城市统计
  const cityStats = visiblePhotos.reduce((acc, photo) => {
    if (photo.location?.city) {
      acc[photo.location.city] = (acc[photo.location.city] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const sortedCities = Object.entries(cityStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // 年份统计
  const yearStats = visiblePhotos.reduce((acc, photo) => {
    const year = new Date(photo.timestamp).getFullYear();
    acc[year] = (acc[year] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  const sortedYears = Object.entries(yearStats)
    .sort((a, b) => Number(b[0]) - Number(a[0]));

  // 标签统计
  const tagStats = visiblePhotos.reduce((acc, photo) => {
    photo.tags?.forEach((tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const sortedTags = Object.entries(tagStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              足迹统计
            </span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-80px)]">
          <div className="space-y-6 py-6">
            {/* 总览卡片 */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-blue-600 mb-2">
                  <Image className="w-5 h-5" />
                  <span className="text-sm font-medium">照片</span>
                </div>
                <p className="text-3xl font-bold text-blue-700">{stats.photos}</p>
              </div>
              <div className="bg-purple-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-purple-600 mb-2">
                  <Video className="w-5 h-5" />
                  <span className="text-sm font-medium">视频</span>
                </div>
                <p className="text-3xl font-bold text-purple-700">{stats.videos}</p>
              </div>
              <div className="bg-green-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-green-600 mb-2">
                  <MapPin className="w-5 h-5" />
                  <span className="text-sm font-medium">有位置</span>
                </div>
                <p className="text-3xl font-bold text-green-700">{stats.withLocation}</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-orange-600 mb-2">
                  <Globe className="w-5 h-5" />
                  <span className="text-sm font-medium">城市</span>
                </div>
                <p className="text-3xl font-bold text-orange-700">{sortedCities.length}</p>
              </div>
            </div>

            {/* 城市分布 */}
            {sortedCities.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-gray-500" />
                  城市分布
                </h3>
                <div className="space-y-2">
                  {sortedCities.map(([city, count]) => (
                    <div
                      key={city}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <span className="font-medium">{city}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{
                              width: `${(count / stats.total) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm text-gray-500 w-8 text-right">
                          {count}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 年份分布 */}
            {sortedYears.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-gray-500" />
                  年份分布
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sortedYears.map(([year, count]) => (
                    <div
                      key={year}
                      className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg"
                    >
                      <span className="font-medium">{year}</span>
                      <span className="text-sm text-gray-500">{count}张</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 热门标签 */}
            {sortedTags.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">热门标签</h3>
                <div className="flex flex-wrap gap-2">
                  {sortedTags.map(([tag, count]) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm"
                    >
                      {tag} ({count})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 导出报告按钮 */}
            <div className="pt-4 border-t">
              <Button className="w-full bg-black hover:bg-gray-800">
                导出足迹报告
              </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
