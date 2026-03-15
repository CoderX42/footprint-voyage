import { useState, useEffect, useCallback } from 'react';
import type { Photo, PhotoGroup, FilterOptions } from '@/types/photo';

const STORAGE_KEY = 'photo-footprint-data';

// 示例照片数据
const samplePhotos: Photo[] = [
  {
    id: '1',
    url: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 30,
    date: new Date(Date.now() - 86400000 * 30).toISOString(),
    location: { lat: 39.9055, lng: 116.3976, name: '天安门广场', city: '北京', country: '中国' },
    description: '北京之旅',
    tags: ['旅行', '北京'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  {
    id: '2',
    url: 'https://images.unsplash.com/photo-1538428494232-9c0d8a3ab403?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1538428494232-9c0d8a3ab403?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 60,
    date: new Date(Date.now() - 86400000 * 60).toISOString(),
    location: { lat: 31.2304, lng: 121.4737, name: '外滩', city: '上海', country: '中国' },
    description: '上海夜景',
    tags: ['旅行', '上海'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  {
    id: '3',
    url: 'https://images.unsplash.com/photo-1583491562506-36357569607b?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1583491562506-36357569607b?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 90,
    date: new Date(Date.now() - 86400000 * 90).toISOString(),
    location: { lat: 23.1065, lng: 113.3245, name: '广州塔', city: '广州', country: '中国' },
    description: '小蛮腰',
    tags: ['旅行', '广州'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  {
    id: '4',
    url: 'https://images.unsplash.com/photo-1591122947157-26bad3a117d2?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1591122947157-26bad3a117d2?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 120,
    date: new Date(Date.now() - 86400000 * 120).toISOString(),
    location: { lat: 22.5431, lng: 114.0579, name: '平安金融中心', city: '深圳', country: '中国' },
    description: '深圳高楼',
    tags: ['旅行', '深圳'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  {
    id: '5',
    url: 'https://images.unsplash.com/photo-1565378435245-2528d587e524?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1565378435245-2528d587e524?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 150,
    date: new Date(Date.now() - 86400000 * 150).toISOString(),
    location: { lat: 30.2489, lng: 120.1453, name: '西湖', city: '杭州', country: '中国' },
    description: '西湖美景',
    tags: ['旅行', '杭州'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  {
    id: '6',
    url: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 180,
    date: new Date(Date.now() - 86400000 * 180).toISOString(),
    location: { lat: 30.6634, lng: 104.0556, name: '宽窄巷子', city: '成都', country: '中国' },
    description: '成都美食',
    tags: ['旅行', '成都'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  {
    id: '7',
    url: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 210,
    date: new Date(Date.now() - 86400000 * 210).toISOString(),
    location: { lat: 34.3841, lng: 109.2785, name: '兵马俑', city: '西安', country: '中国' },
    description: '历史遗迹',
    tags: ['旅行', '西安'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  {
    id: '8',
    url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 240,
    date: new Date(Date.now() - 86400000 * 240).toISOString(),
    location: { lat: 24.4456, lng: 118.0823, name: '鼓浪屿', city: '厦门', country: '中国' },
    description: '海岛风光',
    tags: ['旅行', '厦门'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  // 同一地点多张照片（用于测试聚合功能）
  {
    id: '9',
    url: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 35,
    date: new Date(Date.now() - 86400000 * 35).toISOString(),
    location: { lat: 39.9055, lng: 116.3976, name: '天安门广场', city: '北京', country: '中国' },
    description: '天安门日出',
    tags: ['旅行', '北京'],
    width: 800,
    height: 600,
    isHidden: false,
  },
  {
    id: '10',
    url: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=200&q=60',
    type: 'photo',
    timestamp: Date.now() - 86400000 * 40,
    date: new Date(Date.now() - 86400000 * 40).toISOString(),
    location: { lat: 39.9055, lng: 116.3976, name: '天安门广场', city: '北京', country: '中国' },
    description: '故宫角楼',
    tags: ['旅行', '北京'],
    width: 800,
    height: 600,
    isHidden: false,
  },
];

export function usePhotoStorage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 从本地存储加载照片
  useEffect(() => {
    const loadPhotos = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setPhotos(parsed);
        } else {
          // 首次使用，加载示例数据
          setPhotos(samplePhotos);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(samplePhotos));
        }
      } catch (error) {
        console.error('Failed to load photos:', error);
        setPhotos(samplePhotos);
      }
      setIsLoaded(true);
    };
    loadPhotos();
  }, []);

  // 保存照片到本地存储
  const savePhotos = useCallback((newPhotos: Photo[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPhotos));
      setPhotos(newPhotos);
    } catch (error) {
      console.error('Failed to save photos:', error);
    }
  }, []);

  // 添加照片
  const addPhoto = useCallback((photo: Photo) => {
    setPhotos((prev) => {
      const newPhotos = [photo, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPhotos));
      return newPhotos;
    });
  }, []);

  // 批量添加照片
  const addPhotos = useCallback((newPhotos: Photo[]) => {
    setPhotos((prev) => {
      const combined = [...newPhotos, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(combined));
      return combined;
    });
  }, []);

  // 更新照片
  const updatePhoto = useCallback((id: string, updates: Partial<Photo>) => {
    setPhotos((prev) => {
      const newPhotos = prev.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPhotos));
      return newPhotos;
    });
  }, []);

  // 删除照片
  const deletePhoto = useCallback((id: string) => {
    setPhotos((prev) => {
      const newPhotos = prev.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPhotos));
      return newPhotos;
    });
  }, []);

  // 隐藏/显示照片
  const togglePhotoVisibility = useCallback((id: string) => {
    setPhotos((prev) => {
      const newPhotos = prev.map((p) =>
        p.id === id ? { ...p, isHidden: !p.isHidden } : p
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPhotos));
      return newPhotos;
    });
  }, []);

  // 按地点分组照片
  const getPhotoGroups = useCallback((): PhotoGroup[] => {
    const groups: Record<string, PhotoGroup> = {};
    
    photos.filter(p => !p.isHidden && p.location).forEach((photo) => {
      if (!photo.location) return;
      
      // 使用经纬度精度为2位小数作为分组键（约1公里范围）
      const key = `${photo.location.lat.toFixed(2)},${photo.location.lng.toFixed(2)}`;
      
      if (!groups[key]) {
        groups[key] = {
          location: photo.location,
          photos: [],
          count: 0,
        };
      }
      groups[key].photos.push(photo);
      groups[key].count++;
    });

    return Object.values(groups);
  }, [photos]);

  // 筛选照片
  const filterPhotos = useCallback((filters: FilterOptions): Photo[] => {
    return photos.filter((photo) => {
      if (photo.isHidden) return false;

      // 类型筛选
      if (filters.type !== 'all' && photo.type !== filters.type) {
        return false;
      }

      // 时间筛选
      const photoDate = new Date(photo.timestamp);
      const now = new Date();

      switch (filters.timeRange) {
        case 'year':
          const oneYearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
          if (photoDate < oneYearAgo) return false;
          break;
        case '2024':
          if (photoDate.getFullYear() !== 2024) return false;
          break;
        case '2023':
          if (photoDate.getFullYear() !== 2023) return false;
          break;
        case 'custom':
          if (filters.customStartDate && filters.customEndDate) {
            const start = new Date(filters.customStartDate);
            const end = new Date(filters.customEndDate);
            if (photoDate < start || photoDate > end) return false;
          }
          break;
      }

      return true;
    });
  }, [photos]);

  // 获取统计信息
  const getStats = useCallback(() => {
    const visiblePhotos = photos.filter((p) => !p.isHidden);
    const cities = new Set(visiblePhotos.map((p) => p.location?.city).filter(Boolean));
    const countries = new Set(visiblePhotos.map((p) => p.location?.country).filter(Boolean));

    return {
      total: visiblePhotos.length,
      photos: visiblePhotos.filter((p) => p.type === 'photo').length,
      videos: visiblePhotos.filter((p) => p.type === 'video').length,
      cities: cities.size,
      countries: countries.size,
    };
  }, [photos]);

  // 导出数据
  const exportData = useCallback(() => {
    return JSON.stringify(photos, null, 2);
  }, [photos]);

  // 导入数据
  const importData = useCallback((json: string) => {
    try {
      const imported = JSON.parse(json) as Photo[];
      if (Array.isArray(imported)) {
        savePhotos(imported);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }, [savePhotos]);

  return {
    photos,
    isLoaded,
    addPhoto,
    addPhotos,
    updatePhoto,
    deletePhoto,
    togglePhotoVisibility,
    getPhotoGroups,
    filterPhotos,
    getStats,
    exportData,
    importData,
    savePhotos,
  };
}
