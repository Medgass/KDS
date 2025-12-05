import { TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import type { Order, CompletedOrder } from './SmartKitchenDisplay';

interface KitchenMetricsProps {
  orders: Order[];
  currentTime: number;
  stationWorkload: Record<string, number>;
  completedOrders: CompletedOrder[];
}

export function KitchenMetrics({ orders, currentTime, stationWorkload, completedOrders }: KitchenMetricsProps) {
  const avgWaitTime = orders.length > 0 
    ? orders.reduce((sum, o) => sum + Math.floor((currentTime - o.timestamp) / 60000), 0) / orders.length 
    : 0;

  const urgentCount = orders.filter(o => o.priority === 'urgent').length;
  const readyCount = orders.filter(o => o.status === 'ready').length;
  const totalOrders = orders.length;

  const efficiency = totalOrders > 0 
    ? Math.min(100, Math.max(0, 100 - (avgWaitTime * 5)))
    : 100;

  // Performance calculation based on completed orders
  const recentPerformance = completedOrders.length > 0
    ? completedOrders.slice(0, 5).reduce((sum, o) => sum + o.actualPrepTime, 0) / Math.min(5, completedOrders.length)
    : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      {/* Total Orders */}
      <div className="rounded-xl bg-gradient-to-br from-blue-950/50 to-slate-900/50 border border-blue-500/30 p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-blue-300">Total Commandes</div>
            <div className="mt-1 text-white">{totalOrders}</div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600/30">
            <CheckCircle className="h-6 w-6 text-blue-400" />
          </div>
        </div>
      </div>

      {/* Average Wait Time */}
      <div className="rounded-xl bg-gradient-to-br from-amber-950/50 to-slate-900/50 border border-amber-500/30 p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-amber-300">Temps Moyen</div>
            <div className="mt-1 text-white">{avgWaitTime.toFixed(1)} min</div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-600/30">
            <Clock className="h-6 w-6 text-amber-400" />
          </div>
        </div>
      </div>

      {/* Urgent Orders */}
      <div className="rounded-xl bg-gradient-to-br from-red-950/50 to-slate-900/50 border border-red-500/30 p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-red-300">Urgentes</div>
            <div className="mt-1 text-white">{urgentCount}</div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-600/30">
            <AlertCircle className="h-6 w-6 text-red-400" />
          </div>
        </div>
      </div>

      {/* Efficiency Score */}
      <div className="rounded-xl bg-gradient-to-br from-green-950/50 to-slate-900/50 border border-green-500/30 p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-green-300">Efficacité</div>
            <div className="mt-1 text-white">{efficiency.toFixed(0)}%</div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-600/30">
            <TrendingUp className="h-6 w-6 text-green-400" />
          </div>
        </div>
      </div>
    </div>
  );
}