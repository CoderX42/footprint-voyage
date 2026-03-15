// 照片类型
export interface Photo {
  id: string;
  url: string;
  thumbnail: string;
  type: 'photo' | 'video';
  timestamp: number;
  date: string;
  location?: LocationInfo;
  description?: string;
  tags: string[];
  width: number;
  height: number;
  fileSize?: number;
  fileName?: string;
  isHidden: boolean;
}

// 位置信息
export interface LocationInfo {
  lat: number;
  lng: number;
  name?: string;
  address?: string;
  city?: string;
  country?: string;
}

// 照片分组（按地点）
export interface PhotoGroup {
  location: LocationInfo;
  photos: Photo[];
  count: number;
}

// 筛选条件
export interface FilterOptions {
  timeRange: 'all' | 'year' | '2024' | '2023' | 'custom';
  type: 'all' | 'photo' | 'video';
  customStartDate?: string;
  customEndDate?: string;
}

// 导入结果
export interface ImportResult {
  success: number;
  failed: number;
  photos: Photo[];
  errors: string[];
}

// 地图视图状态
export interface MapViewState {
  center: [number, number];
  zoom: number;
}

// 应用状态
export interface AppState {
  photos: Photo[];
  selectedPhoto: Photo | null;
  currentView: 'map' | 'gallery';
  filterOptions: FilterOptions;
  mapViewState: MapViewState;
}
