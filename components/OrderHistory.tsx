import { History, TrendingUp, Clock, Award } from 'lucide-react';
import type { CompletedOrder } from './SmartKitchenDisplay';

interface OrderHistoryProps {
  completedOrders: CompletedOrder[];
}

export function OrderHistory({ completedOrders }: OrderHistoryProps) {
  if (completedOrders.length === 0) {
    return (
      <div className="rounded-xl bg-slate-800 border border-slate-700 p-12 text-center">
        <History className="mx-auto mb-4 h-16 w-16 text-slate-600" />
        <h3 className="mb-2 text-white">Aucune commande terminée</h3>
        <p className="text-slate-400">L'historique apparaîtra ici une fois les commandes servies</p>
      </div>
    );
  }

  const avgPrepTime = completedOrders.reduce((sum, o) => sum + o.actualPrepTime, 0) / completedOrders.length;
  const fastestOrder = completedOrders.reduce((min, o) => o.actualPrepTime < min.actualPrepTime ? o : min);
  const totalOrders = completedOrders.length;

  return (
    <div className="space-y-4">
      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-gradient-to-br from-blue-950/50 to-slate-900/50 border border-blue-500/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-blue-300">Commandes Servies</div>
              <div className="mt-2 text-white">{totalOrders}</div>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600/30">
              <History className="h-7 w-7 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-gradient-to-br from-green-950/50 to-slate-900/50 border border-green-500/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-green-300">Temps Moyen</div>
              <div className="mt-2 text-white">{avgPrepTime.toFixed(1)} min</div>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-600/30">
              <Clock className="h-7 w-7 text-green-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-gradient-to-br from-yellow-950/50 to-slate-900/50 border border-yellow-500/30 p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-yellow-300">Record de Rapidité</div>
              <div className="mt-2 text-white">{fastestOrder.actualPrepTime} min</div>
              <div className="text-xs text-yellow-400">{fastestOrder.orderNumber}</div>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-yellow-600/30">
              <Award className="h-7 w-7 text-yellow-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Order List */}
      <div className="rounded-xl bg-slate-900/50 border border-slate-700 p-5">
        <h3 className="mb-4 flex items-center gap-2 text-white">
          <History className="h-5 w-5" />
          Historique Détaillé
        </h3>
        
        <div className="space-y-3">
          {completedOrders.map(order => {
            const prepTime = order.actualPrepTime;
            const isExcellent = prepTime <= avgPrepTime * 0.8;
            const isSlow = prepTime >= avgPrepTime * 1.3;

            return (
              <div key={order.id} className={`rounded-lg border p-4 transition-all ${
                isExcellent ? 'bg-green-950/30 border-green-500/30' :
                isSlow ? 'bg-red-950/30 border-red-500/30' :
                'bg-slate-800 border-slate-700'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-white">{order.orderNumber}</span>
                      {order.table && (
                        <span className="text-slate-400">• {order.table}</span>
                      )}
                      {order.isVIP && (
                        <span className="rounded-full bg-yellow-600 px-2 py-0.5 text-xs text-white">⭐ VIP</span>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-2">
                      {order.items.map(item => (
                        <span key={item.id} className="rounded bg-slate-700 px-2 py-1 text-xs text-slate-300">
                          {item.name} x{item.quantity}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span>Serveur: {order.server}</span>
                      <span>Source: {order.source === 'pos' ? '🖥️ POS' : order.source === 'online' ? '🌐 En ligne' : '📞 Téléphone'}</span>
                      <span>
                        {new Date(order.completedAt).toLocaleTimeString('fr-FR')}
                      </span>
                    </div>
                  </div>

                  <div className="ml-4 text-right">
                    <div className={`mb-1 ${
                      isExcellent ? 'text-green-400' :
                      isSlow ? 'text-red-400' :
                      'text-slate-300'
                    }`}>
                      {prepTime} min
                    </div>
                    {isExcellent && (
                      <div className="flex items-center gap-1 text-xs text-green-400">
                        <TrendingUp className="h-3 w-3" />
                        <span>Excellent</span>
                      </div>
                    )}
                    {isSlow && (
                      <div className="text-xs text-red-400">
                        Lent
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
