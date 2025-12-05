import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, Activity, Zap, Users, BarChart } from 'lucide-react';
import type { Order, CompletedOrder, StationName } from './SmartKitchenDisplay';

interface AdvancedAIAssistantProps {
  orders: Order[];
  optimalSequence: Order[];
  stationWorkload: Record<string, number>;
  currentTime: number;
  batchingSuggestions: { station: StationName; orders: Order[]; items: any[] }[];
  completedOrders: CompletedOrder[];
}

export function AdvancedAIAssistant({ 
  orders, 
  optimalSequence, 
  stationWorkload, 
  currentTime,
  batchingSuggestions,
  completedOrders
}: AdvancedAIAssistantProps) {
  
  const generateAdvancedInsights = () => {
    const insights: { type: 'warning' | 'success' | 'info' | 'tip' | 'urgent'; message: string; priority: number }[] = [];

    // 1. Analyse des goulots d'étranglement
    const maxWorkload = Math.max(...Object.values(stationWorkload));
    const bottleneckStation = Object.entries(stationWorkload).find(([_, load]) => load === maxWorkload);
    
    if (bottleneckStation && bottleneckStation[1] > 6) {
      insights.push({
        type: 'urgent',
        message: `🚨 GOULOT: Station ${bottleneckStation[0]} surchargée (${bottleneckStation[1]} plats). Redistribuer immédiatement ou demander renfort.`,
        priority: 10
      });
    } else if (bottleneckStation && bottleneckStation[1] > 4) {
      insights.push({
        type: 'warning',
        message: `⚠️ Station ${bottleneckStation[0]} chargée (${bottleneckStation[1]} plats). Surveiller de près.`,
        priority: 7
      });
    }

    // 2. Commandes urgentes et VIP
    const urgentOrders = orders.filter(o => o.priority === 'urgent' && o.status === 'new');
    const vipOrders = orders.filter(o => o.isVIP && o.status !== 'served');
    
    if (urgentOrders.length > 0) {
      insights.push({
        type: 'urgent',
        message: `🔴 ${urgentOrders.length} commande(s) URGENTE(S): ${urgentOrders.map(o => o.orderNumber).join(', ')}. Traiter EN PRIORITÉ ABSOLUE!`,
        priority: 10
      });
    }
    
    if (vipOrders.length > 0) {
      insights.push({
        type: 'info',
        message: `⭐ ${vipOrders.length} commande(s) VIP en cours. Service premium requis.`,
        priority: 8
      });
    }

    // 3. Suggestions de batching
    if (batchingSuggestions.length > 0) {
      batchingSuggestions.forEach(batch => {
        if (batch.items.length >= 3) {
          insights.push({
            type: 'tip',
            message: `💡 BATCHING: ${batch.items.length} plats à préparer simultanément sur ${batch.station}. Grouper pour gagner ${Math.floor(batch.items.length * 1.5)} min!`,
            priority: 6
          });
        }
      });
    }

    // 4. Prévision de charge
    const newOrdersLast5Min = orders.filter(o => 
      (currentTime - o.timestamp) < 5 * 60 * 1000
    ).length;
    
    if (newOrdersLast5Min >= 4) {
      insights.push({
        type: 'warning',
        message: `📈 FLUX ÉLEVÉ: ${newOrdersLast5Min} commandes en 5 min. Anticiper une période d'affluence. Préparer les stations.`,
        priority: 7
      });
    }

    // 5. Analyse de performance historique
    if (completedOrders.length >= 5) {
      const avgPrepTime = completedOrders.slice(0, 10).reduce((sum, o) => sum + o.actualPrepTime, 0) / Math.min(10, completedOrders.length);
      const recentAvg = completedOrders.slice(0, 3).reduce((sum, o) => sum + o.actualPrepTime, 0) / Math.min(3, completedOrders.length);
      
      if (recentAvg > avgPrepTime * 1.3) {
        insights.push({
          type: 'warning',
          message: `📊 PERFORMANCE: Temps de préparation en hausse (+${((recentAvg/avgPrepTime - 1) * 100).toFixed(0)}%). Vérifier l'efficacité des équipes.`,
          priority: 6
        });
      } else if (recentAvg < avgPrepTime * 0.8) {
        insights.push({
          type: 'success',
          message: `✨ EXCELLENTE PERFORMANCE: Temps de préparation optimisé (-${((1 - recentAvg/avgPrepTime) * 100).toFixed(0)}%). Continuez!`,
          priority: 5
        });
      }
    }

    // 6. Préparation parallèle intelligente
    const ordersWithMultipleCourses = orders.filter(o => 
      o.status === 'new' && 
      new Set(o.items.map(i => i.category)).size > 1
    );
    
    if (ordersWithMultipleCourses.length > 0) {
      ordersWithMultipleCourses.forEach(order => {
        const hasEntree = order.items.some(i => i.category === 'entrée');
        const hasPlat = order.items.some(i => i.category === 'plat');
        const hasDessert = order.items.some(i => i.category === 'dessert');
        
        if (hasEntree && hasPlat) {
          insights.push({
            type: 'tip',
            message: `🎯 ${order.orderNumber}: Lancer l'entrée MAINTENANT, puis le plat dans 5 min pour service optimal.`,
            priority: 7
          });
        }
        
        if (hasDessert && (hasEntree || hasPlat)) {
          insights.push({
            type: 'info',
            message: `🍰 ${order.orderNumber}: Dessert détecté. Le préparer en dernier pour fraîcheur optimale.`,
            priority: 4
          });
        }
      });
    }

    // 7. Optimisation des stations sous-utilisées
    const underutilizedStations = Object.entries(stationWorkload).filter(([_, load]) => load === 0);
    if (underutilizedStations.length > 0 && orders.filter(o => o.status === 'new').length > 0) {
      insights.push({
        type: 'info',
        message: `⚡ Stations ${underutilizedStations.map(([s]) => s).join(', ')} disponibles. Opportunité de parallélisation.`,
        priority: 5
      });
    }

    // 8. Alerte temps de préparation long
    const longPrepOrders = orders.filter(o => {
      const maxTime = Math.max(...o.items.map(i => i.prepTime));
      return maxTime > 15 && o.status === 'new';
    });
    
    if (longPrepOrders.length > 0) {
      insights.push({
        type: 'warning',
        message: `⏱️ ${longPrepOrders.length} commande(s) avec préparation longue (>15 min): ${longPrepOrders.map(o => o.orderNumber).join(', ')}. DÉMARRER MAINTENANT!`,
        priority: 8
      });
    }

    // 9. Machine Learning - Prédiction basée sur l'historique
    if (completedOrders.length >= 10) {
      const currentHour = new Date().getHours();
      const historicalSameHour = completedOrders.filter(o => 
        new Date(o.timestamp).getHours() === currentHour
      );
      
      if (historicalSameHour.length >= 3) {
        const avgOrdersPerHour = historicalSameHour.length;
        const currentOrdersThisHour = orders.length;
        
        if (currentOrdersThisHour > avgOrdersPerHour * 1.5) {
          insights.push({
            type: 'warning',
            message: `🤖 ML: Activité ${((currentOrdersThisHour/avgOrdersPerHour - 1) * 100).toFixed(0)}% au-dessus de la normale pour cette heure. Préparer une montée en charge.`,
            priority: 7
          });
        }
      }
    }

    // 10. Synchronisation multi-tables
    const tableGroups = new Map<string, Order[]>();
    orders.filter(o => o.table && o.status !== 'served').forEach(order => {
      const table = order.table!;
      if (!tableGroups.has(table)) tableGroups.set(table, []);
      tableGroups.get(table)!.push(order);
    });
    
    tableGroups.forEach((tableOrders, table) => {
      if (tableOrders.length > 1) {
        const statuses = tableOrders.map(o => o.status);
        if (statuses.includes('ready') && statuses.includes('preparing')) {
          insights.push({
            type: 'info',
            message: `🍽️ ${table}: Certains plats prêts, d'autres en préparation. Synchroniser le service pour table complète.`,
            priority: 6
          });
        }
      }
    });

    // Trier par priorité
    return insights.sort((a, b) => b.priority - a.priority);
  };

  const insights = generateAdvancedInsights();

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'urgent': return <AlertTriangle className="h-5 w-5 text-red-400 animate-pulse" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-orange-400" />;
      case 'success': return <TrendingUp className="h-5 w-5 text-green-400" />;
      case 'info': return <Activity className="h-5 w-5 text-blue-400" />;
      case 'tip': return <Lightbulb className="h-5 w-5 text-purple-400" />;
      default: return <Sparkles className="h-5 w-5 text-slate-400" />;
    }
  };

  const getInsightStyle = (type: string) => {
    switch (type) {
      case 'urgent': return 'bg-red-950/70 border-red-500/50 text-red-100 shadow-lg shadow-red-900/50';
      case 'warning': return 'bg-orange-950/50 border-orange-500/30 text-orange-100';
      case 'success': return 'bg-green-950/50 border-green-500/30 text-green-100';
      case 'info': return 'bg-blue-950/50 border-blue-500/30 text-blue-100';
      case 'tip': return 'bg-purple-950/50 border-purple-500/30 text-purple-100';
      default: return 'bg-slate-800 border-slate-700 text-slate-200';
    }
  };

  // Calcul du score d'efficacité global
  const calculateEfficiencyScore = () => {
    if (completedOrders.length === 0) return 85;
    
    const recentOrders = completedOrders.slice(0, 10);
    const avgTime = recentOrders.reduce((sum, o) => sum + o.actualPrepTime, 0) / recentOrders.length;
    const targetTime = 12; // Objectif: 12 min
    
    return Math.min(100, Math.max(0, 100 - ((avgTime - targetTime) * 3)));
  };

  const efficiencyScore = calculateEfficiencyScore();

  return (
    <div className="mb-4 rounded-xl bg-gradient-to-br from-purple-950/60 to-slate-900/60 border-2 border-purple-500/40 p-6 shadow-2xl">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 shadow-lg">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <div>
            <h2 className="text-white">Assistant IA Avancé</h2>
            <p className="text-purple-300">Optimisation & Machine Learning en temps réel</p>
          </div>
        </div>
        
        {/* Efficiency Score */}
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/60 border border-purple-500/30 px-5 py-3">
          <BarChart className="h-6 w-6 text-purple-400" />
          <div>
            <div className="text-xs text-purple-300">Score d'Efficacité</div>
            <div className={`text-2xl ${efficiencyScore >= 80 ? 'text-green-400' : efficiencyScore >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
              {efficiencyScore.toFixed(0)}%
            </div>
          </div>
        </div>
      </div>

      {/* Optimal Order Sequence */}
      {optimalSequence.length > 0 && (
        <div className="mb-4 rounded-xl bg-gradient-to-br from-purple-900/50 to-indigo-900/50 border border-purple-500/40 p-4 shadow-lg">
          <h3 className="mb-3 flex items-center gap-2 text-purple-200">
            <Zap className="h-5 w-5" />
            Séquence Optimale (Algorithme IA)
          </h3>
          <div className="space-y-2">
            {optimalSequence.slice(0, 4).map((order, index) => (
              <div key={order.id} className="flex items-center gap-3 rounded-lg bg-slate-900/70 border border-purple-500/20 p-3 transition-all hover:border-purple-500/40">
                <div className={`flex h-9 w-9 items-center justify-center rounded-full text-white shadow-lg ${
                  index === 0 ? 'bg-gradient-to-br from-yellow-500 to-orange-500 animate-pulse' :
                  index === 1 ? 'bg-gradient-to-br from-purple-600 to-pink-600' :
                  'bg-gradient-to-br from-slate-600 to-slate-700'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white">{order.orderNumber}</span>
                    {order.isVIP && <span className="rounded-full bg-yellow-600 px-2 py-0.5 text-xs text-white">⭐ VIP</span>}
                    {order.priority === 'urgent' && <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs text-white animate-pulse">URGENT</span>}
                  </div>
                  <div className="text-purple-300">
                    {order.table} • {Math.max(...order.items.map(i => i.prepTime))} min • {order.items.length} plats
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-slate-400">{order.items.map(i => i.category).filter((v, i, a) => a.indexOf(v) === i).join(', ')}</div>
                  <div className="text-xs text-slate-500">
                    Source: {order.source === 'pos' ? '🖥️ POS' : order.source === 'online' ? '🌐 En ligne' : '📞 Téléphone'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Station Workload with Visual Progress */}
      <div className="mb-4 rounded-xl bg-slate-900/70 border border-slate-700 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-slate-200">
          <Activity className="h-5 w-5" />
          Charge de Travail par Station
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {Object.entries(stationWorkload).map(([station, load]) => {
            const maxLoad = 10;
            const percentage = Math.min(100, (load / maxLoad) * 100);
            const color = percentage > 70 ? 'bg-red-500' : percentage > 40 ? 'bg-amber-500' : 'bg-green-500';
            
            return (
              <div key={station} className="rounded-lg bg-slate-800 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-xl">
                    {station === 'grill' && '🔥'}
                    {station === 'friture' && '🍟'}
                    {station === 'four' && '🍕'}
                    {station === 'pâtes' && '🍝'}
                    {station === 'froid' && '🥗'}
                    {station === 'bar' && '🍹'}
                  </div>
                  <span className={`${load > 5 ? 'text-orange-400' : load > 3 ? 'text-amber-400' : 'text-green-400'}`}>
                    {load}
                  </span>
                </div>
                <div className="capitalize text-slate-300">{station}</div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-700">
                  <div 
                    className={`h-full ${color} transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Insights */}
      <div className="space-y-2">
        <h3 className="mb-3 flex items-center gap-2 text-slate-200">
          <Lightbulb className="h-5 w-5" />
          Insights & Recommandations IA ({insights.length})
        </h3>
        {insights.length > 0 ? (
          <div className="max-h-96 space-y-2 overflow-y-auto pr-2">
            {insights.map((insight, index) => (
              <div key={index} className={`flex items-start gap-3 rounded-lg border p-3 transition-all hover:shadow-lg ${getInsightStyle(insight.type)}`}>
                {getInsightIcon(insight.type)}
                <p className="flex-1" dangerouslySetInnerHTML={{ __html: insight.message }} />
                {insight.priority >= 8 && (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs">
                    {insight.priority}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg bg-green-950/50 border border-green-500/30 p-4 text-green-100">
            <div className="flex items-start gap-3">
              <TrendingUp className="h-5 w-5 text-green-400" />
              <p>✨ Situation optimale! Aucune action critique requise. Le flux de cuisine est parfaitement équilibré.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
