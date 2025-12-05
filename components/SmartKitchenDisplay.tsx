import { useState, useEffect } from 'react';
import { SmartOrderCard } from './SmartOrderCard';
import { AdvancedAIAssistant } from './AdvancedAIAssistant';
import { KitchenMetrics } from './KitchenMetrics';
import { StationView } from './StationView';
import { OrderHistory } from './OrderHistory';
import { NotificationCenter } from './NotificationCenter';
import { StockAlert } from './StockAlert';
import { Clock, ChefHat, Sparkles, TrendingUp, History, Bell, Package } from 'lucide-react';

export type DishCategory = 'entrée' | 'plat' | 'dessert' | 'boisson';
export type CookingMethod = 'cold' | 'hot' | 'grill' | 'oven' | 'friture' | 'pâtes';
export type StationName = 'grill' | 'friture' | 'four' | 'froid' | 'pâtes' | 'bar';

export interface DishItem {
  id: string;
  name: string;
  quantity: number;
  notes?: string;
  prepTime: number;
  category: DishCategory;
  station?: StationName;
  ingredients?: string[];
  startTime?: number; // Timestamp de début
  cookingTimer?: number; // Durée du timer en secondes
}

export interface Order {
  id: string;
  orderNumber: string;
  items: DishItem[];
  status: 'new' | 'preparing' | 'ready' | 'served';
  timestamp: number;
  table?: string;
  server?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  isVIP?: boolean;
  estimatedCompletionTime?: number;
  aiSuggestion?: string;
  source?: 'pos' | 'online' | 'phone';
}

export interface Notification {
  id: string;
  type: 'warning' | 'info' | 'success' | 'urgent';
  message: string;
  timestamp: number;
  actionRequired?: boolean;
  orderId?: string;
}

export interface CompletedOrder extends Order {
  completedAt: number;
  actualPrepTime: number;
}

export interface ChefPerformance {
  name: string;
  avgPrepTime: number;
  ordersCompleted: number;
  efficiency: number; // 0-100
}

// Base de données des plats enrichie
const dishDatabase: Record<string, { prepTime: number; station: StationName; category: DishCategory; ingredients: string[] }> = {
  'Salade César': { prepTime: 3, station: 'froid', category: 'entrée', ingredients: ['laitue', 'parmesan', 'croûtons'] },
  'Soupe du Jour': { prepTime: 2, station: 'froid', category: 'entrée', ingredients: ['légumes', 'bouillon'] },
  'Carpaccio': { prepTime: 4, station: 'froid', category: 'entrée', ingredients: ['boeuf', 'parmesan', 'roquette'] },
  
  'Burger Classique': { prepTime: 8, station: 'grill', category: 'plat', ingredients: ['pain', 'boeuf', 'salade', 'tomate'] },
  'Steak Frites': { prepTime: 10, station: 'grill', category: 'plat', ingredients: ['boeuf', 'pommes de terre'] },
  'Saumon Grillé': { prepTime: 9, station: 'grill', category: 'plat', ingredients: ['saumon', 'citron'] },
  'Côte de Boeuf': { prepTime: 20, station: 'grill', category: 'plat', ingredients: ['boeuf', 'sel', 'poivre'] },
  
  'Pizza Margherita': { prepTime: 12, station: 'four', category: 'plat', ingredients: ['pâte', 'tomate', 'mozzarella'] },
  'Pizza 4 Fromages': { prepTime: 12, station: 'four', category: 'plat', ingredients: ['pâte', 'fromages'] },
  'Poulet Rôti': { prepTime: 15, station: 'four', category: 'plat', ingredients: ['poulet', 'herbes'] },
  
  'Frites': { prepTime: 4, station: 'friture', category: 'plat', ingredients: ['pommes de terre', 'huile'] },
  'Tempura': { prepTime: 6, station: 'friture', category: 'entrée', ingredients: ['crevettes', 'légumes', 'pâte'] },
  
  'Pâtes Carbonara': { prepTime: 7, station: 'pâtes', category: 'plat', ingredients: ['pâtes', 'lardons', 'crème', 'parmesan'] },
  'Risotto': { prepTime: 18, station: 'pâtes', category: 'plat', ingredients: ['riz', 'bouillon', 'parmesan'] },
  
  'Tiramisu': { prepTime: 2, station: 'froid', category: 'dessert', ingredients: ['mascarpone', 'café', 'biscuits'] },
  'Tarte Citron': { prepTime: 3, station: 'froid', category: 'dessert', ingredients: ['citron', 'meringue'] },
  'Fondant Chocolat': { prepTime: 8, station: 'four', category: 'dessert', ingredients: ['chocolat', 'beurre', 'oeufs'] },
  
  'Légumes Vapeur': { prepTime: 6, station: 'froid', category: 'plat', ingredients: ['légumes'] }
};

const initialOrders: Order[] = [
  {
    id: '1',
    orderNumber: '#101',
    items: [
      { id: '1-1', name: 'Salade César', quantity: 1, prepTime: 3, station: 'froid', category: 'entrée', ingredients: ['laitue', 'parmesan', 'croûtons'] },
      { id: '1-2', name: 'Burger Classique', quantity: 2, prepTime: 8, station: 'grill', category: 'plat', ingredients: ['pain', 'boeuf', 'salade'] },
      { id: '1-3', name: 'Frites', quantity: 2, prepTime: 4, station: 'friture', category: 'plat', ingredients: ['pommes de terre'] }
    ],
    status: 'new',
    timestamp: Date.now() - 2 * 60 * 1000,
    table: 'Table 5',
    server: 'Marie',
    priority: 'normal',
    source: 'pos'
  },
  {
    id: '2',
    orderNumber: '#102',
    items: [
      { id: '2-1', name: 'Pizza Margherita', quantity: 1, prepTime: 12, station: 'four', category: 'plat', ingredients: ['pâte', 'tomate', 'mozzarella'] },
      { id: '2-2', name: 'Pizza 4 Fromages', quantity: 1, prepTime: 12, station: 'four', category: 'plat', ingredients: ['pâte', 'fromages'] },
      { id: '2-3', name: 'Tiramisu', quantity: 2, prepTime: 2, station: 'froid', category: 'dessert', ingredients: ['mascarpone', 'café'] }
    ],
    status: 'preparing',
    timestamp: Date.now() - 8 * 60 * 1000,
    table: 'Table 12',
    server: 'Lucas',
    priority: 'high',
    isVIP: true,
    source: 'online'
  },
  {
    id: '3',
    orderNumber: '#103',
    items: [
      { id: '3-1', name: 'Steak Frites', quantity: 1, notes: 'Cuisson à point', prepTime: 10, station: 'grill', category: 'plat', ingredients: ['boeuf', 'pommes de terre'] },
      { id: '3-2', name: 'Saumon Grillé', quantity: 1, prepTime: 9, station: 'grill', category: 'plat', ingredients: ['saumon', 'citron'] }
    ],
    status: 'preparing',
    timestamp: Date.now() - 5 * 60 * 1000,
    table: 'Table 8',
    server: 'Sophie',
    priority: 'normal',
    source: 'pos'
  },
  {
    id: '4',
    orderNumber: '#104',
    items: [
      { id: '4-1', name: 'Carpaccio', quantity: 1, prepTime: 4, station: 'froid', category: 'entrée', ingredients: ['boeuf', 'parmesan'] },
      { id: '4-2', name: 'Pâtes Carbonara', quantity: 2, prepTime: 7, station: 'pâtes', category: 'plat', ingredients: ['pâtes', 'lardons'] },
      { id: '4-3', name: 'Fondant Chocolat', quantity: 2, prepTime: 8, station: 'four', category: 'dessert', ingredients: ['chocolat', 'beurre'] }
    ],
    status: 'new',
    timestamp: Date.now() - 1 * 60 * 1000,
    table: 'Table 3',
    server: 'Marie',
    priority: 'normal',
    source: 'pos'
  },
  {
    id: '5',
    orderNumber: '#105',
    items: [
      { id: '5-1', name: 'Risotto', quantity: 1, prepTime: 18, station: 'pâtes', category: 'plat', ingredients: ['riz', 'bouillon', 'parmesan'] },
      { id: '5-2', name: 'Légumes Vapeur', quantity: 1, prepTime: 6, station: 'froid', category: 'plat', ingredients: ['légumes'] }
    ],
    status: 'new',
    timestamp: Date.now() - 30 * 1000,
    table: 'Table 15',
    server: 'Lucas',
    priority: 'normal',
    source: 'phone'
  },
  {
    id: '6',
    orderNumber: '#106',
    items: [
      { id: '6-1', name: 'Côte de Boeuf', quantity: 1, notes: 'Saignant', prepTime: 20, station: 'grill', category: 'plat', ingredients: ['boeuf'] },
      { id: '6-2', name: 'Frites', quantity: 1, prepTime: 4, station: 'friture', category: 'plat', ingredients: ['pommes de terre'] }
    ],
    status: 'new',
    timestamp: Date.now() - 10 * 60 * 1000,
    table: 'Table 7',
    server: 'Sophie',
    priority: 'urgent',
    source: 'pos'
  }
];

// Stock initial
const initialStock: Record<string, number> = {
  'boeuf': 8,
  'saumon': 12,
  'poulet': 15,
  'pâtes': 50,
  'riz': 30,
  'pommes de terre': 5, // Stock faible
  'tomate': 20,
  'mozzarella': 3, // Stock très faible
  'parmesan': 25,
  'chocolat': 10
};

export function SmartKitchenDisplay() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [completedOrders, setCompletedOrders] = useState<CompletedOrder[]>([]);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [showAI, setShowAI] = useState(true);
  const [selectedStation, setSelectedStation] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'kanban' | 'station' | 'history'>('kanban');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stock, setStock] = useState(initialStock);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showStock, setShowStock] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);
      
      // Auto-update priorities, AI suggestions, and check for notifications
      setOrders(prevOrders => {
        const updated = updateOrderPriorities(prevOrders, now);
        checkForNotifications(updated, now);
        return updated;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const checkForNotifications = (orders: Order[], now: number) => {
    const newNotifications: Notification[] = [];

    orders.forEach(order => {
      const elapsedMinutes = Math.floor((now - order.timestamp) / 60000);
      
      // Notification pour commandes en retard critique
      if (order.status === 'new' && elapsedMinutes >= 15) {
        if (!notifications.find(n => n.orderId === order.id && n.type === 'urgent')) {
          newNotifications.push({
            id: `urgent-${order.id}-${now}`,
            type: 'urgent',
            message: `🚨 ${order.orderNumber} attend depuis ${elapsedMinutes} min! ACTION IMMÉDIATE REQUISE`,
            timestamp: now,
            actionRequired: true,
            orderId: order.id
          });
        }
      }
      
      // Notification pour plats prêts depuis trop longtemps
      if (order.status === 'ready' && elapsedMinutes >= 3) {
        if (!notifications.find(n => n.orderId === order.id && n.type === 'warning')) {
          newNotifications.push({
            id: `ready-${order.id}-${now}`,
            type: 'warning',
            message: `⏰ ${order.orderNumber} est prêt depuis ${elapsedMinutes} min - À servir rapidement!`,
            timestamp: now,
            actionRequired: true,
            orderId: order.id
          });
        }
      }

      // Notification pour préparation parallèle
      if (order.status === 'new' && order.items.some(item => item.category === 'entrée')) {
        const hasMainCourse = order.items.some(item => item.category === 'plat');
        if (hasMainCourse && elapsedMinutes >= 2) {
          if (!notifications.find(n => n.orderId === order.id && n.message.includes('parallèle'))) {
            newNotifications.push({
              id: `parallel-${order.id}-${now}`,
              type: 'info',
              message: `💡 ${order.orderNumber}: Lancer le plat principal maintenant pour synchroniser avec l'entrée`,
              timestamp: now,
              actionRequired: false,
              orderId: order.id
            });
          }
        }
      }
    });

    // Ajouter seulement les nouvelles notifications
    if (newNotifications.length > 0) {
      setNotifications(prev => [...prev, ...newNotifications].slice(-20)); // Garder max 20 notifications
    }
  };

  const updateOrderPriorities = (orders: Order[], now: number): Order[] => {
    return orders.map(order => {
      const elapsedMinutes = Math.floor((now - order.timestamp) / 60000);
      const maxPrepTime = Math.max(...order.items.map(item => item.prepTime));
      
      let priority: Order['priority'] = order.priority;
      let aiSuggestion = '';

      if (order.status === 'new') {
        // VIP toujours haute priorité
        if (order.isVIP) {
          priority = 'high';
        }
        
        // Urgence basée sur le temps d'attente
        if (elapsedMinutes >= 15) {
          priority = 'urgent';
          aiSuggestion = '🚨 CRITIQUE: Commande très en retard! Traiter immédiatement';
        } else if (elapsedMinutes >= 10) {
          priority = 'urgent';
          aiSuggestion = '⚠️ URGENT: Commande en attente depuis trop longtemps';
        } else if (elapsedMinutes >= 7) {
          priority = 'high';
          aiSuggestion = '⏰ Priorité élevée: Commencer maintenant';
        } else if (maxPrepTime >= 15) {
          priority = priority === 'normal' ? 'high' : priority;
          aiSuggestion = '🍳 Temps de préparation long: Démarrer en priorité pour éviter les retards';
        }

        // Suggestions de préparation parallèle
        const categories = [...new Set(order.items.map(i => i.category))];
        if (categories.length > 1 && categories.includes('entrée') && categories.includes('plat')) {
          aiSuggestion = aiSuggestion || '💡 Préparation séquencée: Commencer l\'entrée, puis le plat 3 min après';
        }
      } else if (order.status === 'preparing') {
        const estimatedTotal = elapsedMinutes + maxPrepTime;
        if (estimatedTotal >= 25) {
          priority = 'urgent';
          aiSuggestion = '⚡ Accélérer: Risque de retard important';
        } else if (estimatedTotal >= 20) {
          priority = 'high';
          aiSuggestion = '🔥 Maintenir le rythme pour respecter les délais';
        }
      }

      return { ...order, priority, aiSuggestion: aiSuggestion || order.aiSuggestion };
    });
  };

  const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
    setOrders(orders.map(order => {
      if (order.id === orderId) {
        const updatedOrder = { ...order, status: newStatus };
        
        // Démarrer les timers si on commence la préparation
        if (newStatus === 'preparing' && order.status === 'new') {
          updatedOrder.items = order.items.map(item => ({
            ...item,
            startTime: Date.now()
          }));
        }
        
        return updatedOrder;
      }
      return order;
    }));
    
    // Supprimer les notifications liées
    setNotifications(prev => prev.filter(n => n.orderId !== orderId));
  };

  const completeOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order && order.status === 'served') {
      // Ajouter à l'historique avec métriques
      const completedOrder: CompletedOrder = {
        ...order,
        completedAt: Date.now(),
        actualPrepTime: Math.floor((Date.now() - order.timestamp) / 60000)
      };
      setCompletedOrders(prev => [completedOrder, ...prev].slice(0, 50)); // Garder 50 dernières
      
      // Notification de succès
      setNotifications(prev => [...prev, {
        id: `complete-${orderId}`,
        type: 'success',
        message: `✅ ${order.orderNumber} terminé en ${completedOrder.actualPrepTime} min`,
        timestamp: Date.now(),
        actionRequired: false
      }]);
    }
    
    setOrders(orders.filter(o => o.id !== orderId));
    setNotifications(prev => prev.filter(n => n.orderId !== orderId));
  };

  const dismissNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // Algorithme d'optimisation IA avancé
  const getOptimalOrderSequence = () => {
    const newOrders = orders.filter(o => o.status === 'new');
    
    return [...newOrders].sort((a, b) => {
      // 1. VIP d'abord
      if (a.isVIP !== b.isVIP) return a.isVIP ? -1 : 1;
      
      // 2. Priorité urgente
      const priorityWeight = { urgent: 4, high: 3, normal: 2, low: 1 };
      const priorityDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      // 3. Temps d'attente (plus ancien d'abord)
      const waitDiff = a.timestamp - b.timestamp;
      if (Math.abs(waitDiff) > 3 * 60 * 1000) return waitDiff;
      
      // 4. Catégorie (entrée avant plat avant dessert)
      const categoryWeight = { 'entrée': 3, 'plat': 2, 'dessert': 1, 'boisson': 0 };
      const aMainCategory = a.items[0]?.category || 'plat';
      const bMainCategory = b.items[0]?.category || 'plat';
      const categoryDiff = categoryWeight[bMainCategory] - categoryWeight[aMainCategory];
      if (categoryDiff !== 0) return categoryDiff;
      
      // 5. Temps de préparation (plus long d'abord pour paralléliser)
      const aMaxTime = Math.max(...a.items.map(i => i.prepTime));
      const bMaxTime = Math.max(...b.items.map(i => i.prepTime));
      
      return bMaxTime - aMaxTime;
    });
  };

  // Suggestions de batching
  const getBatchingSuggestions = () => {
    const newOrders = orders.filter(o => o.status === 'new');
    const suggestions: { station: StationName; orders: Order[]; items: DishItem[] }[] = [];

    ['grill', 'four', 'friture', 'pâtes', 'froid'].forEach(station => {
      const ordersForStation = newOrders.filter(order => 
        order.items.some(item => item.station === station)
      );

      if (ordersForStation.length >= 2) {
        const allItems = ordersForStation.flatMap(order => 
          order.items.filter(item => item.station === station)
        );
        
        suggestions.push({
          station: station as StationName,
          orders: ordersForStation,
          items: allItems
        });
      }
    });

    return suggestions;
  };

  const getStationWorkload = () => {
    const workload: Record<string, number> = {
      grill: 0,
      friture: 0,
      four: 0,
      froid: 0,
      pâtes: 0,
      bar: 0
    };

    orders.filter(o => o.status === 'preparing' || o.status === 'new').forEach(order => {
      order.items.forEach(item => {
        if (item.station) {
          workload[item.station] += item.quantity;
        }
      });
    });

    return workload;
  };

  const filteredOrders = selectedStation === 'all' 
    ? orders 
    : orders.filter(order => order.items.some(item => item.station === selectedStation));

  const newOrders = filteredOrders.filter(o => o.status === 'new');
  const preparingOrders = filteredOrders.filter(o => o.status === 'preparing');
  const readyOrders = filteredOrders.filter(o => o.status === 'ready');

  const optimalSequence = getOptimalOrderSequence();
  const stationWorkload = getStationWorkload();
  const batchingSuggestions = getBatchingSuggestions();
  
  // Détecter les stocks faibles
  const lowStockItems = Object.entries(stock).filter(([_, qty]) => qty < 10);

  const unreadNotifications = notifications.filter(n => n.actionRequired).length;

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-orange-600 to-red-600 shadow-lg">
            <ChefHat className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-white">KDS Intelligent Pro</h1>
            <p className="text-slate-400">Système optimisé par IA avancée</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode */}
          <div className="flex rounded-lg bg-slate-800 p-1 border border-slate-700">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-4 py-2 rounded-md transition-colors ${
                viewMode === 'kanban' ? 'bg-orange-600 text-white' : 'text-slate-400'
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => setViewMode('station')}
              className={`px-4 py-2 rounded-md transition-colors ${
                viewMode === 'station' ? 'bg-orange-600 text-white' : 'text-slate-400'
              }`}
            >
              Par Station
            </button>
            <button
              onClick={() => setViewMode('history')}
              className={`px-4 py-2 rounded-md transition-colors ${
                viewMode === 'history' ? 'bg-orange-600 text-white' : 'text-slate-400'
              }`}
            >
              <History className="h-5 w-5" />
            </button>
          </div>

          {/* Stock Alert */}
          <button
            onClick={() => setShowStock(!showStock)}
            className={`relative flex items-center gap-2 rounded-lg px-4 py-2 transition-colors ${
              lowStockItems.length > 0
                ? 'bg-orange-600 text-white animate-pulse' 
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Package className="h-5 w-5" />
            {lowStockItems.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white">
                {lowStockItems.length}
              </span>
            )}
          </button>

          {/* Notifications */}
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-slate-400 transition-colors hover:bg-slate-700"
          >
            <Bell className="h-5 w-5" />
            {unreadNotifications > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white animate-pulse">
                {unreadNotifications}
              </span>
            )}
          </button>

          {/* Station Filter */}
          {viewMode === 'kanban' && (
            <select 
              value={selectedStation}
              onChange={(e) => setSelectedStation(e.target.value)}
              className="rounded-lg bg-slate-800 px-4 py-2 text-white border border-slate-700"
            >
              <option value="all">Toutes les stations</option>
              <option value="grill">🔥 Grill</option>
              <option value="friture">🍟 Friture</option>
              <option value="four">🍕 Four</option>
              <option value="pâtes">🍝 Pâtes</option>
              <option value="froid">🥗 Froid</option>
            </select>
          )}

          {/* AI Toggle */}
          <button
            onClick={() => setShowAI(!showAI)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-colors ${
              showAI 
                ? 'bg-purple-600 text-white' 
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Sparkles className="h-5 w-5" />
            IA
          </button>

          {/* Clock */}
          <div className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 border border-slate-700">
            <Clock className="h-5 w-5 text-slate-400" />
            <span className="text-white">
              {new Date(currentTime).toLocaleTimeString('fr-FR')}
            </span>
          </div>
        </div>
      </div>

      {/* Notifications Panel */}
      {showNotifications && (
        <NotificationCenter 
          notifications={notifications}
          onDismiss={dismissNotification}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {/* Stock Alerts */}
      {showStock && (
        <StockAlert 
          stock={stock}
          onClose={() => setShowStock(false)}
        />
      )}

      {/* Metrics */}
      <KitchenMetrics 
        orders={orders} 
        currentTime={currentTime}
        stationWorkload={stationWorkload}
        completedOrders={completedOrders}
      />

      {/* AI Assistant Panel */}
      {showAI && viewMode !== 'history' && (
        <AdvancedAIAssistant 
          orders={orders}
          optimalSequence={optimalSequence}
          stationWorkload={stationWorkload}
          currentTime={currentTime}
          batchingSuggestions={batchingSuggestions}
          completedOrders={completedOrders}
        />
      )}

      {/* Main Content */}
      {viewMode === 'history' ? (
        <OrderHistory completedOrders={completedOrders} />
      ) : viewMode === 'station' ? (
        <StationView 
          orders={orders}
          currentTime={currentTime}
          onUpdateStatus={updateOrderStatus}
          onComplete={completeOrder}
          optimalSequence={optimalSequence}
        />
      ) : (
        /* Kanban View */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
          {/* New Orders */}
          <div>
            <div className="mb-3 flex items-center justify-between rounded-lg bg-slate-800 p-3 border border-red-500/30">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
                <h2 className="text-white">Nouvelles</h2>
              </div>
              <span className="rounded-full bg-red-600 px-3 py-1 text-white">
                {newOrders.length}
              </span>
            </div>
            <div className="space-y-3">
              {newOrders.map(order => (
                <SmartOrderCard
                  key={order.id}
                  order={order}
                  currentTime={currentTime}
                  onUpdateStatus={updateOrderStatus}
                  onComplete={completeOrder}
                  isOptimal={optimalSequence[0]?.id === order.id}
                />
              ))}
            </div>
          </div>

          {/* Preparing Orders */}
          <div>
            <div className="mb-3 flex items-center justify-between rounded-lg bg-slate-800 p-3 border border-amber-500/30">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span>
                <h2 className="text-white">En Préparation</h2>
              </div>
              <span className="rounded-full bg-amber-600 px-3 py-1 text-white">
                {preparingOrders.length}
              </span>
            </div>
            <div className="space-y-3">
              {preparingOrders.map(order => (
                <SmartOrderCard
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
            <div className="mb-3 flex items-center justify-between rounded-lg bg-slate-800 p-3 border border-green-500/30">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                <h2 className="text-white">Prêtes</h2>
              </div>
              <span className="rounded-full bg-green-600 px-3 py-1 text-white">
                {readyOrders.length}
              </span>
            </div>
            <div className="space-y-3">
              {readyOrders.map(order => (
                <SmartOrderCard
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
      )}
    </div>
  );
}
