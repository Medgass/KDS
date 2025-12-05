import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, Activity } from 'lucide-react';
import type { Order } from './SmartKitchenDisplay';

interface AIAssistantProps {
  orders: Order[];
  optimalSequence: Order[];
  stationWorkload: Record<string, number>;
  currentTime: number;
}

export function AIAssistant({ orders, optimalSequence, stationWorkload, currentTime }: AIAssistantProps) {
  const generateInsights = () => {
    const insights: { type: 'warning' | 'success' | 'info' | 'tip'; message: string }[] = [];

    // Analyser les goulots d'étranglement
    const maxWorkload = Math.max(...Object.values(stationWorkload));
    const bottleneckStation = Object.entries(stationWorkload).find(([_, load]) => load === maxWorkload);
    
    if (bottleneckStation && bottleneckStation[1] > 5) {
      insights.push({
        type: 'warning',
        message: `⚠️ Station ${bottleneckStation[0]} surchargée (${bottleneckStation[1]} plats). Redistribuer les tâches si possible.`
      });
    }

    // Commandes urgentes
    const urgentOrders = orders.filter(o => o.priority === 'urgent' && o.status === 'new');
    if (urgentOrders.length > 0) {
      insights.push({
        type: 'warning',
        message: `🚨 ${urgentOrders.length} commande(s) urgente(s) en attente! Action immédiate requise.`
      });
    }

    // Commandes longues
    const longPrepOrders = orders.filter(o => {
      const maxTime = Math.max(...o.items.map(i => i.prepTime));
      return maxTime > 15 && o.status === 'new';
    });
    if (longPrepOrders.length > 0) {
      insights.push({
        type: 'tip',
        message: `💡 ${longPrepOrders.length} commande(s) avec temps de préparation long (>15 min). Commencer maintenant pour optimiser le flux.`
      });
    }

    // Optimisation par groupement
    const stationsInUse = new Set(
      orders
        .filter(o => o.status === 'new')
        .flatMap(o => o.items)
        .map(i => i.station)
    );
    
    if (stationsInUse.size > 0) {
      const groupableStations = Array.from(stationsInUse);
      insights.push({
        type: 'info',
        message: `📊 Stations actives: ${groupableStations.join(', ')}. Grouper les plats par station pour maximiser l'efficacité.`
      });
    }

    // Performance globale
    const avgWaitTime = orders.length > 0 
      ? orders.reduce((sum, o) => sum + Math.floor((currentTime - o.timestamp) / 60000), 0) / orders.length 
      : 0;
    
    if (avgWaitTime < 5) {
      insights.push({
        type: 'success',
        message: `✅ Excellent! Temps d'attente moyen: ${avgWaitTime.toFixed(1)} minutes. Continuez comme ça!`
      });
    } else if (avgWaitTime > 10) {
      insights.push({
        type: 'warning',
        message: `⏱️ Temps d'attente moyen élevé: ${avgWaitTime.toFixed(1)} minutes. Accélérer le rythme.`
      });
    }

    // Suggestions de parallélisation
    const canParallelize = orders.filter(o => o.status === 'new').some((order1, i, arr) => 
      arr.slice(i + 1).some(order2 => {
        const stations1 = new Set(order1.items.map(item => item.station));
        const stations2 = new Set(order2.items.map(item => item.station));
        return ![...stations1].some(s => stations2.has(s));
      })
    );

    if (canParallelize) {
      insights.push({
        type: 'tip',
        message: `⚡ Opportunité de parallélisation détectée! Certaines commandes utilisent des stations différentes et peuvent être préparées simultanément.`
      });
    }

    return insights;
  };

  const insights = generateInsights();

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="h-5 w-5 text-orange-400" />;
      case 'success': return <TrendingUp className="h-5 w-5 text-green-400" />;
      case 'info': return <Activity className="h-5 w-5 text-blue-400" />;
      case 'tip': return <Lightbulb className="h-5 w-5 text-purple-400" />;
      default: return <Sparkles className="h-5 w-5 text-slate-400" />;
    }
  };

  const getInsightStyle = (type: string) => {
    switch (type) {
      case 'warning': return 'bg-orange-950/50 border-orange-500/30 text-orange-100';
      case 'success': return 'bg-green-950/50 border-green-500/30 text-green-100';
      case 'info': return 'bg-blue-950/50 border-blue-500/30 text-blue-100';
      case 'tip': return 'bg-purple-950/50 border-purple-500/30 text-purple-100';
      default: return 'bg-slate-800 border-slate-700 text-slate-200';
    }
  };

  return (
    <div className="mb-4 rounded-xl bg-gradient-to-br from-purple-950/50 to-slate-900/50 border border-purple-500/30 p-5 shadow-2xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-600">
          <Sparkles className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-white">Assistant IA - Optimisation en Temps Réel</h2>
          <p className="text-purple-300">Suggestions intelligentes pour maximiser l'efficacité</p>
        </div>
      </div>

      {/* Optimal Order Sequence */}
      {optimalSequence.length > 0 && (
        <div className="mb-4 rounded-lg bg-purple-900/40 border border-purple-500/30 p-4">
          <h3 className="mb-2 flex items-center gap-2 text-purple-200">
            <TrendingUp className="h-5 w-5" />
            Ordre Optimal de Préparation
          </h3>
          <div className="space-y-2">
            {optimalSequence.slice(0, 3).map((order, index) => (
              <div key={order.id} className="flex items-center gap-3 rounded-lg bg-slate-900/60 p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-600 text-white">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="text-white">{order.orderNumber} - {order.table}</div>
                  <div className="text-purple-300">
                    {Math.max(...order.items.map(i => i.prepTime))} min • {order.items.length} plats
                  </div>
                </div>
                <div className="text-purple-400">
                  {order.priority === 'urgent' && '🔴 Urgent'}
                  {order.priority === 'high' && '🟠 Priorité'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Station Workload */}
      <div className="mb-4 rounded-lg bg-slate-900/60 border border-slate-700 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-slate-200">
          <Activity className="h-5 w-5" />
          Charge de Travail par Station
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {Object.entries(stationWorkload).map(([station, load]) => (
            <div key={station} className="rounded-lg bg-slate-800 p-3 text-center">
              <div className="mb-1 text-xl">
                {station === 'grill' && '🔥'}
                {station === 'friture' && '🍟'}
                {station === 'four' && '🍕'}
                {station === 'pâtes' && '🍝'}
                {station === 'froid' && '🥗'}
              </div>
              <div className="capitalize text-slate-300">{station}</div>
              <div className={`mt-1 ${load > 5 ? 'text-orange-400' : load > 3 ? 'text-amber-400' : 'text-green-400'}`}>
                {load} plats
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Insights */}
      <div className="space-y-2">
        <h3 className="mb-3 flex items-center gap-2 text-slate-200">
          <Lightbulb className="h-5 w-5" />
          Insights & Recommandations
        </h3>
        {insights.length > 0 ? (
          insights.map((insight, index) => (
            <div key={index} className={`flex items-start gap-3 rounded-lg border p-3 ${getInsightStyle(insight.type)}`}>
              {getInsightIcon(insight.type)}
              <p className="flex-1">{insight.message}</p>
            </div>
          ))
        ) : (
          <div className="rounded-lg bg-green-950/50 border border-green-500/30 p-3 text-green-100">
            <div className="flex items-start gap-3">
              <TrendingUp className="h-5 w-5 text-green-400" />
              <p>✨ Tout va bien! Aucune action urgente requise. Continuez le bon travail!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
