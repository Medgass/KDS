import { X, AlertTriangle, Info, CheckCircle, AlertCircle } from 'lucide-react';
import type { Notification } from './SmartKitchenDisplay';

interface NotificationCenterProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
  onClose: () => void;
}

export function NotificationCenter({ notifications, onDismiss, onClose }: NotificationCenterProps) {
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'urgent': return <AlertCircle className="h-5 w-5 text-red-400" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-orange-400" />;
      case 'success': return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'info': return <Info className="h-5 w-5 text-blue-400" />;
    }
  };

  const getNotificationStyle = (type: Notification['type']) => {
    switch (type) {
      case 'urgent': return 'bg-red-950/80 border-red-500/50 shadow-red-900/50';
      case 'warning': return 'bg-orange-950/80 border-orange-500/40';
      case 'success': return 'bg-green-950/80 border-green-500/40';
      case 'info': return 'bg-blue-950/80 border-blue-500/40';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 pointer-events-none">
      <div className="w-full max-w-md pointer-events-auto">
        <div className="rounded-xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800 p-4">
            <h3 className="text-white">Centre de Notifications</h3>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-[600px] overflow-y-auto p-4">
            {notifications.length === 0 ? (
              <div className="rounded-lg bg-slate-800 p-6 text-center text-slate-400">
                <CheckCircle className="mx-auto mb-2 h-8 w-8" />
                <p>Aucune notification</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map(notification => (
                  <div
                    key={notification.id}
                    className={`rounded-lg border p-4 shadow-lg ${getNotificationStyle(notification.type)} ${
                      notification.actionRequired ? 'ring-2 ring-yellow-500/50 animate-pulse' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1">
                        <p className="text-white">{notification.message}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {new Date(notification.timestamp).toLocaleTimeString('fr-FR')}
                        </p>
                      </div>
                      <button
                        onClick={() => onDismiss(notification.id)}
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {notification.actionRequired && (
                      <div className="mt-2 rounded bg-yellow-900/40 border border-yellow-500/30 px-3 py-1 text-xs text-yellow-200">
                        ⚡ Action requise
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
