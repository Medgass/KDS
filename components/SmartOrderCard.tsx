import { Clock, User, CheckCircle, PlayCircle, XCircle, AlertCircle, Sparkles, Timer } from 'lucide-react';
import type { Order } from './SmartKitchenDisplay';

interface SmartOrderCardProps {
  order: Order;
  currentTime: number;
  onUpdateStatus: (orderId: string, status: Order['status']) => void;
  onComplete: (orderId: string) => void;
  isOptimal?: boolean;
}

const stationIcons = {
  grill: '🔥',
  friture: '🍟',
  four: '🍕',
  pâtes: '🍝',
  froid: '🥗',
  bar: '🍹'
};

const categoryIcons = {
  'entrée': '🥗',
  'plat': '🍽️',
  'dessert': '🍰',
  'boisson': '🍹'
};

export function SmartOrderCard({ order, currentTime, onUpdateStatus, onComplete, isOptimal }: SmartOrderCardProps) {
  const elapsedMinutes = Math.floor((currentTime - order.timestamp) / 60000);
  const maxPrepTime = Math.max(...order.items.map(item => item.prepTime));
  const totalPrepTime = order.items.reduce((sum, item) => sum + item.prepTime, 0);
  
  const priorityStyles = {
    urgent: 'border-red-600 bg-red-950/50 shadow-red-500/20',
    high: 'border-orange-500 bg-orange-950/30 shadow-orange-500/10',
    normal: 'border-slate-700 bg-slate-800/80',
    low: 'border-slate-800 bg-slate-900/50'
  };

  const priorityBadge = {
    urgent: { text: 'URGENT', color: 'bg-red-600 text-white animate-pulse' },
    high: { text: 'PRIORITÉ', color: 'bg-orange-600 text-white' },
    normal: { text: 'NORMAL', color: 'bg-slate-600 text-slate-200' },
    low: { text: 'BASSE', color: 'bg-slate-700 text-slate-400' }
  };

  const getTimerColor = () => {
    if (order.priority === 'urgent') return 'text-red-400';
    if (order.priority === 'high') return 'text-orange-400';
    if (elapsedMinutes >= 7) return 'text-amber-400';
    return 'text-slate-400';
  };

  const estimatedCompletion = order.status === 'new' 
    ? maxPrepTime 
    : Math.max(0, maxPrepTime - elapsedMinutes);

  return (
    <div className={`rounded-xl border-2 ${priorityStyles[order.priority]} p-4 shadow-xl transition-all hover:shadow-2xl ${isOptimal ? 'ring-2 ring-purple-500' : ''}`}>
      {/* Optimal Badge */}
      {isOptimal && (
        <div className="mb-2 flex items-center gap-2 rounded-lg bg-purple-600 px-3 py-1 text-white">
          <Sparkles className="h-4 w-4" />
          <span>Recommandé par IA - COMMENCER MAINTENANT</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-white">{order.orderNumber}</span>
            <span className={`rounded px-2 py-0.5 ${priorityBadge[order.priority].color}`}>
              {priorityBadge[order.priority].text}
            </span>
            {order.isVIP && (
              <span className="rounded-full bg-yellow-600 px-2 py-0.5 text-xs text-white">⭐ VIP</span>
            )}
          </div>
          {order.table && (
            <div className="mt-1 text-slate-300">{order.table}</div>
          )}
          {order.source && (
            <div className="mt-1 text-xs text-slate-400">
              {order.source === 'pos' && '🖥️ POS'}
              {order.source === 'online' && '🌐 En ligne'}
              {order.source === 'phone' && '📞 Téléphone'}
            </div>
          )}
        </div>
        <div className={`flex items-center gap-1 ${getTimerColor()}`}>
          <Clock className="h-5 w-5" />
          <div className="text-right">
            <div>{elapsedMinutes} min</div>
            {order.status !== 'ready' && (
              <div className="text-xs">
                +{estimatedCompletion} min
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Suggestion */}
      {order.aiSuggestion && (
        <div className="mb-3 rounded-lg bg-purple-900/40 border border-purple-500/30 p-2 text-purple-200">
          <div className="flex items-start gap-2">
            <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>{order.aiSuggestion}</span>
          </div>
        </div>
      )}

      {/* Items with Category and Station Info */}
      <div className="mb-3 space-y-2">
        {order.items.map(item => {
          const itemElapsed = item.startTime ? Math.floor((currentTime - item.startTime) / 1000) : 0;
          const cookingProgress = item.startTime && item.cookingTimer 
            ? Math.min(100, (itemElapsed / item.cookingTimer) * 100)
            : 0;

          return (
            <div key={item.id} className="rounded-lg bg-slate-900/60 p-2 border border-slate-700">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {item.category && (
                      <span className="text-lg" title={item.category}>
                        {categoryIcons[item.category]}
                      </span>
                    )}
                    {item.station && (
                      <span className="text-lg" title={item.station}>
                        {stationIcons[item.station]}
                      </span>
                    )}
                    <span className="text-white">{item.name}</span>
                  </div>
                  {item.notes && (
                    <div className="mt-1 flex items-start gap-1 text-amber-400">
                      <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <span>{item.notes}</span>
                    </div>
                  )}
                  
                  {/* Cooking Timer Progress */}
                  {item.startTime && order.status === 'preparing' && (
                    <div className="mt-2">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-slate-400">Cuisson en cours</span>
                        <span className={`${cookingProgress >= 100 ? 'text-green-400' : 'text-blue-400'}`}>
                          {Math.floor(itemElapsed / 60)}:{(itemElapsed % 60).toString().padStart(2, '0')} / {item.prepTime}:00
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
                        <div 
                          className={`h-full transition-all duration-1000 ${
                            cookingProgress >= 100 ? 'bg-green-500' : 'bg-blue-500'
                          }`}
                          style={{ width: `${Math.min(100, cookingProgress)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className="ml-2 flex flex-col gap-1 items-end">
                  <span className="rounded bg-slate-700 px-2 py-0.5 text-white">
                    x{item.quantity}
                  </span>
                  <span className="text-xs text-slate-400">
                    {item.prepTime} min
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Prep Time Summary */}
      <div className="mb-3 flex items-center justify-between rounded-lg bg-slate-900/40 px-3 py-2 border border-slate-700">
        <span className="text-slate-400">Temps total estimé</span>
        <span className="text-white">{maxPrepTime} min</span>
      </div>

      {/* Server */}
      {order.server && (
        <div className="mb-3 flex items-center gap-2 text-slate-400">
          <User className="h-4 w-4" />
          <span>{order.server}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {order.status === 'new' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'preparing')}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2.5 text-white transition-all hover:from-amber-700 hover:to-orange-700 hover:shadow-lg"
          >
            <PlayCircle className="h-5 w-5" />
            Commencer
          </button>
        )}
        
        {order.status === 'preparing' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'ready')}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2.5 text-white transition-all hover:from-green-700 hover:to-emerald-700 hover:shadow-lg"
          >
            <CheckCircle className="h-5 w-5" />
            Prêt
          </button>
        )}

        {order.status === 'ready' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'served')}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2.5 text-white transition-all hover:from-blue-700 hover:to-cyan-700 hover:shadow-lg"
          >
            <CheckCircle className="h-5 w-5" />
            Servir
          </button>
        )}
        
        {order.status === 'served' && (
          <button
            onClick={() => onComplete(order.id)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2.5 text-white transition-all hover:from-green-700 hover:to-emerald-700 hover:shadow-lg"
          >
            <CheckCircle className="h-5 w-5" />
            Terminer
          </button>
        )}

        <button
          onClick={() => onComplete(order.id)}
          className="rounded-lg bg-slate-700 px-3 py-2 text-slate-300 transition-colors hover:bg-slate-600"
          title="Annuler"
        >
          <XCircle className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}