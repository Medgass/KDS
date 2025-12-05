import { useState, useEffect } from 'react';
import { OrderCard } from './OrderCard';
import { Clock, ChefHat } from 'lucide-react';

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: OrderItem[];
  status: 'new' | 'preparing' | 'ready';
  timestamp: number;
  table?: string;
  server?: string;
}

// Données de démonstration
const mockOrders: Order[] = [
  {
    id: '1',
    orderNumber: '#001',
    items: [
      { id: '1-1', name: 'Burger Classique', quantity: 2 },
      { id: '1-2', name: 'Frites', quantity: 2 },
      { id: '1-3', name: 'Salade César', quantity: 1, notes: 'Sans croûtons' }
    ],
    status: 'new',
    timestamp: Date.now() - 2 * 60 * 1000,
    table: 'Table 5',
    server: 'Marie'
  },
  {
    id: '2',
    orderNumber: '#002',
    items: [
      { id: '2-1', name: 'Pizza Margherita', quantity: 1 },
      { id: '2-2', name: 'Pizza 4 Fromages', quantity: 1 },
      { id: '2-3', name: 'Tiramisu', quantity: 2 }
    ],
    status: 'preparing',
    timestamp: Date.now() - 8 * 60 * 1000,
    table: 'Table 12',
    server: 'Lucas'
  },
  {
    id: '3',
    orderNumber: '#003',
    items: [
      { id: '3-1', name: 'Steak Frites', quantity: 1, notes: 'Cuisson à point' },
      { id: '3-2', name: 'Saumon Grillé', quantity: 1 }
    ],
    status: 'preparing',
    timestamp: Date.now() - 5 * 60 * 1000,
    table: 'Table 8',
    server: 'Sophie'
  },
  {
    id: '4',
    orderNumber: '#004',
    items: [
      { id: '4-1', name: 'Pâtes Carbonara', quantity: 2 },
      { id: '4-2', name: 'Soupe du Jour', quantity: 1 }
    ],
    status: 'new',
    timestamp: Date.now() - 1 * 60 * 1000,
    table: 'Table 3',
    server: 'Marie'
  },
  {
    id: '5',
    orderNumber: '#005',
    items: [
      { id: '5-1', name: 'Poulet Rôti', quantity: 1 },
      { id: '5-2', name: 'Légumes Vapeur', quantity: 1 }
    ],
    status: 'ready',
    timestamp: Date.now() - 12 * 60 * 1000,
    table: 'Table 15',
    server: 'Lucas'
  }
];

export function KitchenDisplay() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const completeOrder = (orderId: string) => {
    setOrders(orders.filter(order => order.id !== orderId));
  };

  const newOrders = orders.filter(o => o.status === 'new');
  const preparingOrders = orders.filter(o => o.status === 'preparing');
  const readyOrders = orders.filter(o => o.status === 'ready');

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-600">
            <ChefHat className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-white">Système de Cuisine</h1>
            <p className="text-slate-400">Commandes en temps réel</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2">
          <Clock className="h-5 w-5 text-slate-400" />
          <span className="text-white">
            {new Date(currentTime).toLocaleTimeString('fr-FR')}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="rounded-lg bg-red-600 p-4">
          <div className="text-red-100">Nouvelles</div>
          <div className="text-white">{newOrders.length} commandes</div>
        </div>
        <div className="rounded-lg bg-amber-600 p-4">
          <div className="text-amber-100">En préparation</div>
          <div className="text-white">{preparingOrders.length} commandes</div>
        </div>
        <div className="rounded-lg bg-green-600 p-4">
          <div className="text-green-100">Prêtes</div>
          <div className="text-white">{readyOrders.length} commandes</div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* New Orders */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-white">
            <span className="h-2 w-2 rounded-full bg-red-500"></span>
            Nouvelles Commandes
          </h2>
          <div className="space-y-4">
            {newOrders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                currentTime={currentTime}
                onUpdateStatus={updateOrderStatus}
                onComplete={completeOrder}
              />
            ))}
          </div>
        </div>

        {/* Preparing Orders */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-white">
            <span className="h-2 w-2 rounded-full bg-amber-500"></span>
            En Préparation
          </h2>
          <div className="space-y-4">
            {preparingOrders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                currentTime={currentTime}
                onUpdateStatus={updateOrderStatus}
                onComplete={completeOrder}
              />
            ))}
          </div>
        </div>

        {/* Ready Orders */}
        <div>
          <h2 className="mb-4 flex items-center gap-2 text-white">
            <span className="h-2 w-2 rounded-full bg-green-500"></span>
            Prêtes à Servir
          </h2>
          <div className="space-y-4">
            {readyOrders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                currentTime={currentTime}
                onUpdateStatus={updateOrderStatus}
                onComplete={completeOrder}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
