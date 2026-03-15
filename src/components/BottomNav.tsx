import { Map, Images } from 'lucide-react';

interface BottomNavProps {
  currentView: 'map' | 'gallery';
  onViewChange: (view: 'map' | 'gallery') => void;
}

export function BottomNav({ currentView, onViewChange }: BottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t z-50">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        <button
          onClick={() => onViewChange('map')}
          className={`flex flex-col items-center gap-1 flex-1 py-2 transition-colors ${
            currentView === 'map'
              ? 'text-blue-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <div
            className={`relative p-2 rounded-xl transition-all ${
              currentView === 'map' ? 'bg-blue-50' : ''
            }`}
          >
            <Map
              className={`w-6 h-6 transition-transform ${
                currentView === 'map' ? 'scale-110' : ''
              }`}
            />
            {currentView === 'map' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />
            )}
          </div>
          <span className="text-xs font-medium">地图</span>
        </button>

        <button
          onClick={() => onViewChange('gallery')}
          className={`flex flex-col items-center gap-1 flex-1 py-2 transition-colors ${
            currentView === 'gallery'
              ? 'text-blue-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <div
            className={`relative p-2 rounded-xl transition-all ${
              currentView === 'gallery' ? 'bg-blue-50' : ''
            }`}
          >
            <Images
              className={`w-6 h-6 transition-transform ${
                currentView === 'gallery' ? 'scale-110' : ''
              }`}
            />
            {currentView === 'gallery' && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />
            )}
          </div>
          <span className="text-xs font-medium">图库</span>
        </button>
      </div>

      {/* iPhone 底部安全区域 */}
      <div className="h-safe-area-inset-bottom bg-white" />
    </div>
  );
}
