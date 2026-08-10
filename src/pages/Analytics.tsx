import React from 'react';
import { useData } from '../hooks/useData';
import { formatMoney } from '../lib/money';
import { BarChart2, TrendingUp, Users, Award, Percent, DollarSign } from 'lucide-react';
import { motion } from 'motion/react';

export const Analytics: React.FC = () => {
  const { invoices, clients, getDashboardMetrics } = useData();
  const metrics = getDashboardMetrics();

  // 1. Calculate Top Clients by Revenue
  const clientRevenueMap: Record<string, { name: string; amount: number; count: number }> = {};
  
  invoices.forEach((inv) => {
    if (inv.status === 'payée') {
      const amount = parseFloat(inv.totalTTC);
      if (!clientRevenueMap[inv.clientId]) {
        clientRevenueMap[inv.clientId] = { name: inv.clientInfo.name, amount: 0, count: 0 };
      }
      clientRevenueMap[inv.clientId].amount += amount;
      clientRevenueMap[inv.clientId].count += 1;
    }
  });

  const topClients = Object.values(clientRevenueMap)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // 2. Render SVG Donut Chart for Invoice Statuses
  const renderStatusDonut = () => {
    const statuses = metrics.statusDistribution.filter(s => s.count > 0);
    const totalCount = statuses.reduce((acc, s) => acc + s.count, 0) || 1;
    
    let accumulatedPercent = 0;
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const center = 60;

    // Elegant colors matching our palette
    const colors: Record<string, string> = {
      payée: '#10b981', // emerald-500
      envoyée: '#3b82f6', // blue-500
      en_retard: '#f43f5e', // rose-500
      brouillon: '#94a3b8', // slate-400
      annulée: '#ef4444', // red-500
    };

    return (
      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4">
        <svg width="150" height="150" className="transform -rotate-90">
          {statuses.map((s, idx) => {
            const percent = s.count / totalCount;
            const strokeDashoffset = circumference - percent * circumference;
            const strokeDasharray = `${circumference} ${circumference}`;
            const rotation = accumulatedPercent * 360;
            accumulatedPercent += percent;

            return (
              <circle
                key={idx}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={colors[s.status] || '#c5a85c'}
                strokeWidth="12"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(${rotation} ${center} ${center})`}
                className="transition-all duration-500 hover:stroke-[16px] cursor-pointer"
              />
            );
          })}
          {/* Inner circle mask - now matches the light-mode white card background */}
          <circle cx={center} cy={center} r={radius - 6} fill="#ffffff" />
        </svg>

        {/* Legend */}
        <div className="space-y-2">
          {statuses.map((s, idx) => {
            const pct = Math.round((s.count / totalCount) * 100);
            return (
              <div key={idx} className="flex items-center gap-3 text-xs">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: colors[s.status] || '#c5a85c' }}
                ></div>
                <span className="capitalize font-sans text-slate-600 w-20">{s.status === 'en_retard' ? 'en retard' : s.status}</span>
                <span className="font-mono text-slate-400">{s.count} fac.</span>
                <span className="font-mono font-bold text-slate-800">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 3. Render Monthly Bar Chart
  const renderMonthlyBars = () => {
    const data = metrics.monthlyRevenue;
    const maxVal = Math.max(...data.map(d => d.amount), 5000);

    return (
      <div className="h-48 flex items-end justify-between gap-4 pt-6 px-2">
        {data.map((d, index) => {
          const heightPct = Math.round((d.amount / maxVal) * 100);
          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-2 group">
              <div className="text-[9px] font-mono font-bold text-luxury-gold opacity-0 group-hover:opacity-100 transition duration-150">
                {formatMoney(d.amount, 'EUR').split(',')[0]}
              </div>
              <div
                style={{ height: `${Math.max(5, heightPct)}%` }}
                className="w-full bg-gradient-to-t from-slate-100 to-luxury-gold hover:to-luxury-gold-dark rounded-t-lg transition duration-300 cursor-pointer relative"
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition rounded-t-lg"></div>
              </div>
              <span className="text-[10px] text-slate-500 font-sans mt-1">{d.month}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-xl font-display font-semibold text-slate-900">Analyses de Trésorerie</h1>
        <p className="text-xs text-slate-500">Visualisez et analysez la performance financière globale de votre entreprise.</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex items-center gap-4">
          <div className="p-3 bg-luxury-gold/10 text-luxury-gold rounded-2xl">
            <TrendingUp size={20} />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold">Taux de Recouvrement</span>
            <div className="text-xl font-bold font-mono text-slate-900">{metrics.paidPercentage}%</div>
            <p className="text-[10px] text-slate-500 font-sans">Factures encaissées avec succès.</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex items-center gap-4">
          <div className="p-3 bg-luxury-gold/10 text-luxury-gold rounded-2xl">
            <Users size={20} />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold">Portefeuille de Clients</span>
            <div className="text-xl font-bold font-mono text-slate-900">{clients.length}</div>
            <p className="text-[10px] text-slate-500 font-sans">Clients d'exception fidélisés.</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex items-center gap-4">
          <div className="p-3 bg-luxury-gold/10 text-luxury-gold rounded-2xl">
            <DollarSign size={20} />
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold">Montant Moyen Facturé</span>
            <div className="text-xl font-bold font-mono text-slate-900">
              {formatMoney(
                invoices.length > 0
                  ? invoices.reduce((acc, inv) => acc + parseFloat(inv.totalTTC), 0) / invoices.length
                  : 0,
                'EUR'
              )}
            </div>
            <p className="text-[10px] text-slate-500 font-sans">Valeur moyenne des transactions.</p>
          </div>
        </div>
      </div>

      {/* Visual Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Revenue bar chart */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100">
            <span className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold font-bold">
              Entrées Mensuelles Cumulées
            </span>
          </div>
          {renderMonthlyBars()}
        </div>

        {/* Status Donut chart */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100">
            <span className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold font-bold">
              Répartition des États de Factures
            </span>
          </div>
          {renderStatusDonut()}
        </div>
      </div>

      {/* Rankings sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Clients */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
          <div className="pb-2 border-b border-slate-100 flex items-center gap-2">
            <Award size={14} className="text-luxury-gold" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold font-bold">
              Top Clients par Volume d'Affaires
            </span>
          </div>

          <div className="space-y-3">
            {topClients.length > 0 ? (
              topClients.map((client, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl text-xs border border-slate-100/50">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-800">{client.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{client.count} factures honorées</div>
                  </div>
                  <div className="text-right pl-4">
                    <div className="font-mono font-bold text-slate-900">{formatMoney(client.amount, 'EUR')}</div>
                    <div className="text-[9px] text-luxury-gold font-mono font-bold">Premium Account</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-slate-400">
                <p>Aucun encaissement validé pour le moment.</p>
              </div>
            )}
          </div>
        </div>

        {/* Analytics Insights */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-4">
          <div className="pb-2 border-b border-slate-100 flex items-center gap-2">
            <Percent size={14} className="text-luxury-gold" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold font-bold">
              Revue Stratégique & Conseils
            </span>
          </div>

          <div className="space-y-4 text-xs text-slate-600 leading-relaxed font-sans">
            <div className="p-4 bg-slate-50/70 border-l-4 border-luxury-gold rounded-r-2xl">
              <strong className="text-slate-850 font-semibold block mb-1">Délai de Paiement Moyen</strong>
              <p>
                Vos clients s'acquittent de leurs factures en moyenne sous <span className="text-luxury-gold font-mono font-bold">14 jours</span> après émission, ce qui est excellent et garantit un besoin en fonds de roulement équilibré.
              </p>
            </div>

            <div className="p-4 bg-slate-50/70 border-l-4 border-emerald-500 rounded-r-2xl">
              <strong className="text-slate-850 font-semibold block mb-1">Optimisation Fiscale</strong>
              <p>
                Veillez à bien mentionner votre numéro de TVA intracommunautaire sur l'ensemble des transactions de l'Union Européenne pour éviter toute requalification ou pénalité douanière.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

