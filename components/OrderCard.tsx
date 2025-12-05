import { Clock, User, CheckCircle, PlayCircle, XCircle } from 'lucide-react';
import type { Order } from './KitchenDisplay';

interface OrderCardProps {
  order: Order;
  currentTime: number;
  onUpdateStatus: (orderId: string, status: Order['status']) => void;
  onComplete: (orderId: string) => void;
}

export function OrderCard({ order, currentTime, onUpdateStatus, onComplete }: OrderCardProps) {
  const elapsedMinutes = Math.floor((currentTime - order.timestamp) / 60000);
  const isUrgent = elapsedMinutes >= 10;
  const isWarning = elapsedMinutes >= 7 && elapsedMinutes < 10;

  const statusColors = {
    new: 'bg-red-600 border-red-500',
    preparing: 'bg-amber-600 border-amber-500',
    ready: 'bg-green-600 border-green-500'
  };

  const getTimerColor = () => {
    if (isUrgent) return 'text-red-400';
    if (isWarning) return 'text-amber-400';
    return 'text-slate-400';
  };

  return (
    <div className={`rounded-lg border-2 ${statusColors[order.status]} bg-slate-800 p-4 shadow-lg transition-all hover:shadow-xl`}>
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div>
          <div className="text-white">{order.orderNumber}</div>
          {order.table && (
            <div className="text-slate-300">{order.table}</div>
          )}
        </div>
        <div className={`flex items-center gap-1 ${getTimerColor()}`}>
          <Clock className="h-4 w-4" />
          <span>{elapsedMinutes} min</span>
        </div>
      </div>

      {/* Items */}
      <div className="mb-3 space-y-2">
        {order.items.map(item => (
          <div key={item.id} className="rounded bg-slate-700 p-2">
            <div className="flex items-start justify-between">
              <span className="text-white">{item.name}</span>
              <span className="ml-2 rounded bg-slate-600 px-2 py-0.5 text-white">
                x{item.quantity}
              </span>
            </div>
            {item.notes && (
              <div className="mt-1 text-amber-400">
                Note: {item.notes}
              </div>
            )}
          </div>
        ))}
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
            className="flex flex-1 items-center justify-center gap-2 rounded bg-amber-600 px-4 py-2 text-white transition-colors hover:bg-amber-700"
          >
            <PlayCircle className="h-4 w-4" />
            Commencer
          </button>
        )}
        
        {order.status === 'preparing' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'ready')}
            className="flex flex-1 items-center justify-center gap-2 rounded bg-green-600 px-4 py-2 text-white transition-colors hover:bg-green-700"
          >
            <CheckCircle className="h-4 w-4" />
            Prêt
          </button>
        )}

        {order.status === 'ready' && (
          <button
            onClick={() => onComplete(order.id)}
            className="flex flex-1 items-center justify-center gap-2 rounded bg-slate-600 px-4 py-2 text-white transition-colors hover:bg-slate-700"
          >
            <CheckCircle className="h-4 w-4" />
            Servie
          </button>
        )}

        <button
          onClick={() => onComplete(order.id)}
          className="rounded bg-slate-700 px-3 py-2 text-slate-300 transition-colors hover:bg-slate-600"
        >
          <XCircle className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
