import { X, Package, AlertTriangle, CheckCircle } from 'lucide-react';

interface StockAlertProps {
  stock: Record<string, number>;
  onClose: () => void;
}

export function StockAlert({ stock, onClose }: StockAlertProps) {
  const criticalItems = Object.entries(stock).filter(([_, qty]) => qty < 5);
  const lowItems = Object.entries(stock).filter(([_, qty]) => qty >= 5 && qty < 10);
  const okItems = Object.entries(stock).filter(([_, qty]) => qty >= 10);

  return (
    <div className="mb-4 rounded-xl bg-gradient-to-br from-orange-950/60 to-slate-900/60 border-2 border-orange-500/40 p-5 shadow-2xl">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-600">
            <Package className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-white">Gestion des Stocks</h3>
            <p className="text-orange-300">État en temps réel</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Critical Stock */}
        {criticalItems.length > 0 && (
          <div className="rounded-lg bg-red-950/50 border border-red-500/40 p-4">
            <div className="mb-3 flex items-center gap-2 text-red-300">
              <AlertTriangle className="h-5 w-5" />
              <span>Stock Critique</span>
            </div>
            <div className="space-y-2">
              {criticalItems.map(([item, qty]) => (
                <div key={item} className="flex items-center justify-between rounded bg-red-900/40 p-2">
                  <span className="capitalize text-red-100">{item}</span>
                  <span className="rounded-full bg-red-600 px-2 py-1 text-xs text-white animate-pulse">
                    {qty} restant{qty > 1 ? 's' : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Low Stock */}
        {lowItems.length > 0 && (
          <div className="rounded-lg bg-orange-950/50 border border-orange-500/40 p-4">
            <div className="mb-3 flex items-center gap-2 text-orange-300">
              <AlertTriangle className="h-5 w-5" />
              <span>Stock Faible</span>
            </div>
            <div className="space-y-2">
              {lowItems.map(([item, qty]) => (
                <div key={item} className="flex items-center justify-between rounded bg-orange-900/40 p-2">
                  <span className="capitalize text-orange-100">{item}</span>
                  <span className="rounded-full bg-orange-600 px-2 py-1 text-xs text-white">
                    {qty}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OK Stock */}
        {okItems.length > 0 && (
          <div className="rounded-lg bg-green-950/50 border border-green-500/40 p-4">
            <div className="mb-3 flex items-center gap-2 text-green-300">
              <CheckCircle className="h-5 w-5" />
              <span>Stock OK</span>
            </div>
            <div className="space-y-2">
              {okItems.slice(0, 5).map(([item, qty]) => (
                <div key={item} className="flex items-center justify-between rounded bg-green-900/40 p-2">
                  <span className="capitalize text-green-100">{item}</span>
                  <span className="rounded-full bg-green-700 px-2 py-1 text-xs text-white">
                    {qty}
                  </span>
                </div>
              ))}
              {okItems.length > 5 && (
                <div className="text-center text-xs text-green-400">
                  +{okItems.length - 5} autres ingrédients
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {criticalItems.length > 0 && (
        <div className="mt-4 rounded-lg bg-red-900/40 border border-red-500/30 p-3 text-red-200">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <div>
              <div className="mb-1">Alerte Stock Critique</div>
              <div className="text-sm text-red-300">
                Réapprovisionner immédiatement: {criticalItems.map(([item]) => item).join(', ')}
              </div>
              <div className="mt-2 text-xs text-red-400">
                ⚠️ Ne pas accepter de commandes utilisant ces ingrédients
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
