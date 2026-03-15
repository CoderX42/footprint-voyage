import { useState, useCallback, useMemo } from 'react';
import { Plus, Filter, BarChart3, Settings, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Toaster, toast } from 'sonner';
import { MapView } from '@/components/MapView';
import { PhotoImport } from '@/components/PhotoImport';
import { PhotoPreview } from '@/components/PhotoPreview';
import { PhotoDetail } from '@/components/PhotoDetail';
import { GalleryView } from '@/components/GalleryView';
import { FilterPanel } from '@/components/FilterPanel';
import { BottomNav } from '@/components/BottomNav';
import { StatsPanel } from '@/components/StatsPanel';
import { usePhotoStorage } from '@/hooks/usePhotoStorage';
import type { Photo, PhotoGroup, FilterOptions } from '@/types/photo';
import './App.css';

function App() {
  const {
    photos,
    isLoaded,
    addPhotos,
    updatePhoto,
    deletePhoto,
    togglePhotoVisibility,
    getPhotoGroups,
    filterPhotos,
  } = usePhotoStorage();

  const [currentView, setCurrentView] = useState<'map' | 'gallery'>('map');
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [selectedPhotoGroup, setSelectedPhotoGroup] = useState<PhotoGroup | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    timeRange: 'all',
    type: 'all',
  });

  // 获取照片分组
  const photoGroups = useMemo(() => getPhotoGroups(), [photos, getPhotoGroups]);

  // 获取筛选后的照片
  const filteredPhotos = useMemo(
    () => filterPhotos(filterOptions),
    [photos, filterOptions, filterPhotos]
  );

  // 处理导入照片
  const handleImport = useCallback(
    (newPhotos: Photo[]) => {
      addPhotos(newPhotos);
      toast.success(`成功导入 ${newPhotos.length} 张照片`);
    },
    [addPhotos]
  );

  // 处理标记点击
  const handleMarkerClick = useCallback((group: PhotoGroup) => {
    setSelectedPhotoGroup(group);
    setIsPreviewOpen(true);
  }, []);

  // 处理照片点击
  const handlePhotoClick = useCallback((photo: Photo) => {
    setSelectedPhoto(photo);
    setIsDetailOpen(true);
  }, []);

  // 处理照片导航
  const handlePhotoNavigate = useCallback((photo: Photo) => {
    setSelectedPhoto(photo);
  }, []);

  // 处理更新照片
  const handleUpdatePhoto = useCallback(
    (id: string, updates: Partial<Photo>) => {
      updatePhoto(id, updates);
      toast.success('照片信息已更新');
    },
    [updatePhoto]
  );

  // 处理删除照片
  const handleDeletePhoto = useCallback(
    (id: string) => {
      deletePhoto(id);
      toast.success('照片已删除');
      if (selectedPhoto?.id === id) {
        setIsDetailOpen(false);
        setSelectedPhoto(null);
      }
    },
    [deletePhoto, selectedPhoto]
  );

  // 处理隐藏/显示照片
  const handleToggleVisibility = useCallback(
    (id: string) => {
      togglePhotoVisibility(id);
      const photo = photos.find((p) => p.id === id);
      toast.success(photo?.isHidden ? '照片已显示' : '照片已隐藏');
    },
    [togglePhotoVisibility, photos]
  );

  // 处理筛选变化
  const handleFilterChange = useCallback((newFilters: FilterOptions) => {
    setFilterOptions(newFilters);
    toast.success('筛选已应用');
  }, []);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-white">
      <Toaster position="top-center" richColors />

      {/* 顶部导航栏 */}
      <header className="flex items-center justify-between px-4 h-14 border-b bg-white z-40">
        <div className="flex items-center gap-2">
          <MapPin className="w-6 h-6 text-blue-500" />
          <h1 className="text-lg font-semibold">地图足迹</h1>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsFilterOpen(true)}
          >
            <Filter className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsStatsOpen(true)}
          >
            <BarChart3 className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="flex-1 overflow-hidden relative">
        {currentView === 'map' ? (
          <MapView
            photos={filteredPhotos}
            photoGroups={photoGroups}
            onMarkerClick={handleMarkerClick}
          />
        ) : (
          <GalleryView
            photos={photos}
            onPhotoClick={handlePhotoClick}
            filterOptions={filterOptions}
            onFilterChange={handleFilterChange}
          />
        )}

        {/* 添加按钮（仅在地图视图显示） */}
        {currentView === 'map' && (
          <Button
            className="absolute bottom-24 right-4 z-[1000] rounded-full w-14 h-14 shadow-lg bg-blue-500 hover:bg-blue-600"
            onClick={() => setIsImportOpen(true)}
          >
            <Plus className="w-6 h-6" />
          </Button>
        )}
      </main>

      {/* 底部导航 */}
      <BottomNav currentView={currentView} onViewChange={setCurrentView} />

      {/* 导入对话框 */}
      <PhotoImport
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImport={handleImport}
      />

      {/* 照片预览浮层 */}
      <PhotoPreview
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setSelectedPhotoGroup(null);
        }}
        photoGroup={selectedPhotoGroup}
        onPhotoClick={handlePhotoClick}
        onUpdatePhoto={handleUpdatePhoto}
        onDeletePhoto={handleDeletePhoto}
        onToggleVisibility={handleToggleVisibility}
      />

      {/* 照片详情全屏 */}
      <PhotoDetail
        photo={selectedPhoto}
        photos={filteredPhotos}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedPhoto(null);
        }}
        onNavigate={handlePhotoNavigate}
        onUpdatePhoto={handleUpdatePhoto}
        onDeletePhoto={handleDeletePhoto}
        onToggleVisibility={handleToggleVisibility}
      />

      {/* 筛选面板 */}
      <FilterPanel
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filterOptions}
        onFiltersChange={handleFilterChange}
        photoCount={filteredPhotos.length}
      />

      {/* 统计面板 */}
      <StatsPanel
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        photos={photos}
      />
    </div>
  );
}

export default App;
