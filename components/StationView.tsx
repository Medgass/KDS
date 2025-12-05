import { SmartOrderCard } from './SmartOrderCard';
import type { Order, StationName } from './SmartKitchenDisplay';

interface StationViewProps {
  orders: Order[];
  currentTime: number;
  onUpdateStatus: (orderId: string, status: Order['status']) => void;
  onComplete: (orderId: string) => void;
  optimalSequence: Order[];
}

const stations: { name: StationName; icon: string; label: string; color: string }[] = [
  { name: 'grill', icon: '🔥', label: 'Grill', color: 'from-red-950/50 to-orange-950/50 border-red-500/30' },
  { name: 'four', icon: '🍕', label: 'Four', color: 'from-orange-950/50 to-amber-950/50 border-orange-500/30' },
  { name: 'friture', icon: '🍟', label: 'Friture', color: 'from-amber-950/50 to-yellow-950/50 border-amber-500/30' },
  { name: 'pâtes', icon: '🍝', label: 'Pâtes & Risottos', color: 'from-yellow-950/50 to-lime-950/50 border-yellow-500/30' },
  { name: 'froid', icon: '🥗', label: 'Froid & Desserts', color: 'from-blue-950/50 to-cyan-950/50 border-blue-500/30' }
];

export function StationView({ orders, currentTime, onUpdateStatus, onComplete, optimalSequence }: StationViewProps) {
  const getOrdersForStation = (station: StationName) => {
    return orders.filter(order => 
      order.status !== 'served' && 
      order.items.some(item => item.station === station)
    );
  };

  const getStationLoad = (station: StationName) => {
    const stationOrders = getOrdersForStation(station);
    return stationOrders.reduce((sum, order) => {
      const stationItems = order.items.filter(item => item.station === station);
      return sum + stationItems.reduce((itemSum, item) => itemSum + item.quantity, 0);
    }, 0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {stations.map(station => {
        const stationOrders = getOrdersForStation(station.name);
        const load = getStationLoad(station.name);
        const isOverloaded = load > 6;
        const isBusy = load > 3;

        return (
          <div key={station.name} className="space-y-3">
            {/* Station Header */}
            <div className={`rounded-xl bg-gradient-to-br ${station.color} border p-4 shadow-lg ${
              isOverloaded ? 'animate-pulse' : ''
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{station.icon}</div>
                  <div>
                    <h3 className="text-white">{station.label}</h3>
                    <p className="text-slate-300">{stationOrders.length} commandes</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`mb-1 ${
                    isOverloaded ? 'text-red-400' : 
                    isBusy ? 'text-amber-400' : 
                    'text-green-400'
                  }`}>
                    {load} plats
                  </div>
                  <div className="text-xs text-slate-400">
                    {isOverloaded ? '⚠️ Surchargé' : 
                     isBusy ? '🔥 Chargé' : 
                     '✅ OK'}
                  </div>
                </div>
              </div>

              {/* Load Bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-900/40">
                <div 
                  className={`h-full transition-all duration-500 ${
                    isOverloaded ? 'bg-red-500' : 
                    isBusy ? 'bg-amber-500' : 
                    'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(100, (load / 10) * 100)}%` }}
                />
              </div>
            </div>

            {/* Orders for this station */}
            <div className="space-y-3">
              {stationOrders.length === 0 ? (
                <div className="rounded-lg bg-slate-800 border border-slate-700 p-6 text-center text-slate-400">
                  Aucune commande active
                </div>
              ) : (
                stationOrders.map(order => (
                  <SmartOrderCard
                    key={order.id}
                    order={order}
                    currentTime={currentTime}
                    onUpdateStatus={onUpdateStatus}
                    onComplete={onComplete}
                    isOptimal={optimalSequence[0]?.id === order.id}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
