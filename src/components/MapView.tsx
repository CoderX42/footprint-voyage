import { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, Navigation, Plus, Minus, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Photo, PhotoGroup, LocationInfo } from '@/types/photo';

// 修复 Leaflet 默认图标问题
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapViewProps {
  photos: Photo[];
  photoGroups: PhotoGroup[];
  onMarkerClick: (group: PhotoGroup) => void;
  onMapClick?: (location: LocationInfo) => void;
  selectedLocation?: LocationInfo | null;
  isSelectingLocation?: boolean;
}

// 创建自定义标记图标
function createThumbnailIcon(photo: Photo, count: number = 1): L.DivIcon {
  const size = count > 1 ? 48 : 40;
  const hasMultiple = count > 1;
  
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 8px;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        overflow: hidden;
        position: relative;
        background: #f0f0f0;
      ">
        <img 
          src="${photo.thumbnail}" 
          style="width: 100%; height: 100%; object-fit: cover;"
          onerror="this.style.display='none'"
        />
        ${hasMultiple ? `
          <div style="
            position: absolute;
            top: -4px;
            right: -4px;
            width: 20px;
            height: 20px;
            background: #007AFF;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 11px;
            font-weight: 600;
            border: 2px solid white;
            box-shadow: 0 1px 3px rgba(0,0,0,0.3);
          ">${count}</div>
        ` : ''}
      </div>
      <div style="
        position: absolute;
        bottom: -8px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 8px solid transparent;
        border-right: 8px solid transparent;
        border-top: 10px solid white;
        filter: drop-shadow(0 2px 2px rgba(0,0,0,0.2));
      "></div>
    `,
    iconSize: [size, size + 10],
    iconAnchor: [size / 2, size + 10],
    popupAnchor: [0, -size - 10],
  });
}

export function MapView({
  photos,
  photoGroups,
  onMarkerClick,
  onMapClick,
  selectedLocation,
  isSelectingLocation,
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const selectionMarkerRef = useRef<L.Marker | null>(null);
  const [currentLayer, setCurrentLayer] = useState<'standard' | 'satellite'>('standard');
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // 初始化地图
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [35.8617, 104.1954], // 中国中心
      zoom: 4,
      zoomControl: false,
      attributionControl: false,
    });

    // 添加标准图层
    const standardLayer = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution: '© OpenStreetMap contributors',
      }
    );
    standardLayer.addTo(map);
    tileLayerRef.current = standardLayer;

    // 创建标记图层组
    markersLayerRef.current = L.layerGroup().addTo(map);

    mapRef.current = map;

    // 点击事件
    map.on('click', (e) => {
      if (isSelectingLocation && onMapClick) {
        onMapClick({
          lat: e.latlng.lat,
          lng: e.latlng.lng,
        });
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [isSelectingLocation, onMapClick]);

  // 切换地图图层
  const switchLayer = useCallback(() => {
    if (!mapRef.current || !tileLayerRef.current) return;

    const newLayer = currentLayer === 'standard' ? 'satellite' : 'standard';
    
    mapRef.current.removeLayer(tileLayerRef.current);

    if (newLayer === 'satellite') {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 19,
          attribution: '© Esri',
        }
      );
    } else {
      tileLayerRef.current = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          maxZoom: 19,
          attribution: '© OpenStreetMap contributors',
        }
      );
    }

    tileLayerRef.current.addTo(mapRef.current);
    tileLayerRef.current.bringToBack();
    setCurrentLayer(newLayer);
  }, [currentLayer]);

  // 定位到当前位置
  const locateUser = useCallback(() => {
    if (!mapRef.current) return;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          mapRef.current?.flyTo([latitude, longitude], 14, {
            duration: 1.5,
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          alert('无法获取当前位置，请检查定位权限');
        }
      );
    } else {
      alert('您的浏览器不支持地理定位');
    }
  }, []);

  // 更新标记
  useEffect(() => {
    if (!markersLayerRef.current || !mapRef.current) return;

    // 清除现有标记
    markersLayerRef.current.clearLayers();

    // 添加新标记
    photoGroups.forEach((group) => {
      if (!group.location) return;

      const firstPhoto = group.photos[0];
      const marker = L.marker(
        [group.location.lat, group.location.lng],
        {
          icon: createThumbnailIcon(firstPhoto, group.count),
        }
      );

      marker.on('click', () => {
        onMarkerClick(group);
      });

      markersLayerRef.current?.addLayer(marker);
    });
  }, [photoGroups, onMarkerClick]);

  // 更新选择标记
  useEffect(() => {
    if (!mapRef.current) return;

    // 移除旧的选择标记
    if (selectionMarkerRef.current) {
      selectionMarkerRef.current.remove();
      selectionMarkerRef.current = null;
    }

    // 添加新的选择标记
    if (selectedLocation && isSelectingLocation) {
      const marker = L.marker([selectedLocation.lat, selectedLocation.lng], {
        icon: L.divIcon({
          className: 'selection-marker',
          html: `
            <div style="
              width: 24px;
              height: 24px;
              border-radius: 50%;
              background: #007AFF;
              border: 3px solid white;
              box-shadow: 0 2px 8px rgba(0,122,255,0.5);
              animation: pulse 1.5s infinite;
            "></div>
            <style>
              @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.2); }
              }
            </style>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        }),
      });

      marker.addTo(mapRef.current);
      selectionMarkerRef.current = marker;

      // 飞到选择位置
      mapRef.current.flyTo([selectedLocation.lat, selectedLocation.lng], 14, {
        duration: 1,
      });
    }
  }, [selectedLocation, isSelectingLocation]);

  // 缩放控制
  const zoomIn = useCallback(() => {
    mapRef.current?.zoomIn();
  }, []);

  const zoomOut = useCallback(() => {
    mapRef.current?.zoomOut();
  }, []);

  return (
    <div className="relative w-full h-full">
      {/* 地图容器 */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* 图层切换按钮 */}
      <Button
        variant="secondary"
        size="sm"
        className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm shadow-md hover:bg-white"
        onClick={switchLayer}
      >
        <Layers className="w-4 h-4 mr-2" />
        {currentLayer === 'standard' ? '标准' : '卫星'}
      </Button>

      {/* 定位按钮 */}
      <Button
        variant="secondary"
        size="icon"
        className="absolute top-4 right-4 z-[1000] bg-white/90 backdrop-blur-sm shadow-md hover:bg-white"
        onClick={locateUser}
      >
        <Navigation className="w-4 h-4" />
      </Button>

      {/* 缩放控制 */}
      <div className="absolute bottom-24 right-4 z-[1000] flex flex-col gap-2">
        <Button
          variant="secondary"
          size="icon"
          className="bg-white/90 backdrop-blur-sm shadow-md hover:bg-white"
          onClick={zoomIn}
        >
          <Plus className="w-4 h-4" />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="bg-white/90 backdrop-blur-sm shadow-md hover:bg-white"
          onClick={zoomOut}
        >
          <Minus className="w-4 h-4" />
        </Button>
      </div>

      {/* 选择位置提示 */}
      {isSelectingLocation && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[1000] bg-black/80 text-white px-4 py-2 rounded-full text-sm">
          点击地图选择位置
        </div>
      )}

      {/* 统计信息 */}
      <div className="absolute bottom-24 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-md">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-blue-500" />
            <span>{photoGroups.length} 个地点</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-gray-400">|</span>
            <span>{photos.filter(p => !p.isHidden).length} 张照片</span>
          </div>
        </div>
      </div>
    </div>
  );
}
