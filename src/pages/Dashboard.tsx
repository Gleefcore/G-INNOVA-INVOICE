import React from 'react';
import { useData } from '../hooks/useData';
import { formatMoney } from '../lib/money';
import { CreditCard, DollarSign, Clock, AlertTriangle, FileText, ArrowUpRight, Plus, UserPlus, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  onCreateInvoice: () => void;
  onEditInvoice: (id: string) => void;
  onNavigateToTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onCreateInvoice,
  onEditInvoice,
  onNavigateToTab,
}) => {
  const { user, invoices, getDashboardMetrics } = useData();
  const metrics = getDashboardMetrics();

  // Get 4 most recent invoices
  const recentInvoices = invoices.slice(0, 4);

  // Quick stats definitions
  const kpis = [
    {
      title: 'Total Facturé',
      amount: metrics.totalInvoiced,
      percentage: '100%',
      color: 'text-luxury-gold',
      bgColor: 'bg-luxury-gold-light',
      icon: DollarSign,
      progress: 100,
      progressColor: 'bg-luxury-gold',
    },
    {
      title: 'Montant Encaissé',
      amount: metrics.totalPaid,
      percentage: `${metrics.paidPercentage}%`,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      icon: CreditCard,
      progress: metrics.paidPercentage,
      progressColor: 'bg-emerald-500',
    },
    {
      title: 'En Attente de Virement',
      amount: metrics.totalPending,
      percentage: `${metrics.pendingPercentage}%`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      icon: Clock,
      progress: metrics.pendingPercentage,
      progressColor: 'bg-blue-500',
    },
    {
      title: 'Créances en Retard',
      amount: metrics.totalOverdue,
      percentage: `${metrics.overduePercentage}%`,
      color: 'text-rose-600',
      bgColor: 'bg-rose-50',
      icon: AlertTriangle,
      progress: metrics.overduePercentage,
      progressColor: 'bg-rose-500',
    },
  ];

  // SVG Chart rendering helper
  const renderRevenueChart = () => {
    const data = metrics.monthlyRevenue;
    const maxVal = Math.max(...data.map(d => d.amount), 5000); // minimum scale limit
    const height = 140;
    const width = 500;
    const padding = 20;

    // Map coordinates
    const points = data.map((d, index) => {
      const x = padding + (index * (width - padding * 2)) / (data.length - 1);
      const y = height - padding - (d.amount / maxVal) * (height - padding * 2);
      return { x, y, label: d.month, val: d.amount };
    });

    const pathData = points.reduce((acc, p, i) => {
      return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
    }, '');

    // Area path data
    const areaPathData = points.length > 0
      ? `${pathData} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
      : '';

    return (
      <div className="w-full h-full flex flex-col justify-between">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C5A85C" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#C5A85C" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#F1F5F9" strokeWidth="1.5" />
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4" />

          {/* Fill Area */}
          {areaPathData && <path d={areaPathData} fill="url(#chartGradient)" />}

          {/* Main Line */}
          {pathData && (
            <path
              d={pathData}
              fill="none"
              stroke="#C5A85C"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Interactive Points */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill="#FFFFFF"
                stroke="#C5A85C"
                strokeWidth="2.5"
              />
              <text
                x={p.x}
                y={p.y - 10}
                textAnchor="middle"
                fontSize="8"
                fill="#0F172A"
                fontWeight="600"
                fontFamily="sans-serif"
                className="opacity-0 hover:opacity-100 transition duration-150 cursor-pointer"
              >
                {Math.round(p.val / 1000)}k
              </text>
              <text
                x={p.x}
                y={height - 4}
                textAnchor="middle"
                fontSize="8"
                fill="#94A3B8"
                fontWeight="500"
                fontFamily="sans-serif"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* 1. Welcoming Hero Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-[#090D16] via-[#1F190F] to-[#090D16] border border-luxury-gold/30 rounded-3xl p-6 md:p-8 shadow-[0_12px_30px_rgba(197,168,92,0.1)] relative overflow-hidden text-white">
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2 text-luxury-gold text-xs font-mono tracking-widest uppercase">
            <Sparkles size={14} /> Cabinet Financier Privé
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-medium tracking-tight text-white">
            Bonjour, {user?.displayName ? user.displayName.split(' ')[0] : 'Visiteur'}
          </h1>
          <p className="text-slate-200/90 text-sm max-w-lg font-sans">
            Pilotez votre facturation haut de gamme en toute simplicité. Vos calculs sont certifiés conformes avec <span className="text-luxury-gold font-mono font-semibold">decimal.js</span>.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex gap-3 z-10 w-full md:w-auto">
          <button
            onClick={onCreateInvoice}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-luxury-gold hover:bg-luxury-gold-dark text-white font-bold py-2.5 px-5 rounded-xl text-xs transition cursor-pointer shadow-md border border-luxury-gold"
          >
            <Plus size={16} /> Créer Facture
          </button>
          <button
            onClick={() => onNavigateToTab('clients')}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold py-2.5 px-5 rounded-xl text-xs transition cursor-pointer"
          >
            <UserPlus size={16} /> Nouveau Client
          </button>
        </div>

        {/* Backdrop glowing background circle */}
        <div className="absolute right-0 bottom-0 w-64 h-64 bg-luxury-gold/5 rounded-full blur-3xl -z-10 transform translate-x-20 translate-y-20"></div>
      </div>

      {/* 2. KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_12px_40px_rgb(0,0,0,0.05)] transition-all duration-300 space-y-4 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs text-slate-500 font-semibold font-sans">{kpi.title}</span>
                <div className={`p-2.5 rounded-2xl ${kpi.bgColor} ${kpi.color}`}>
                  <Icon size={16} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-2xl font-bold font-sans text-slate-900 tracking-tight">
                  {formatMoney(kpi.amount, 'EUR')}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Part relative</span>
                  <span className="font-mono font-semibold">{kpi.percentage}</span>
                </div>
              </div>

              {/* Progress bar indicator */}
              <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                <div
                  style={{ width: `${kpi.progress}%` }}
                  className={`h-full ${kpi.progressColor} transition-all duration-500`}
                ></div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 3. Charts and Activity section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Analytics mini card */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold font-bold">
              Évolution du Chiffre d'Affaires Encaissé
            </span>
            <button
              onClick={() => onNavigateToTab('analyses')}
              className="text-[10px] text-slate-400 hover:text-luxury-gold transition flex items-center gap-1 cursor-pointer font-medium"
            >
              Analyses Détaillées <ArrowUpRight size={12} />
            </button>
          </div>

          <div className="flex-grow flex items-center justify-center p-2 min-h-[160px]">
            {renderRevenueChart()}
          </div>
        </div>

        {/* Recent Invoices status feed */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-[11px] font-mono uppercase tracking-widest text-luxury-gold font-bold">
              Derniers Mouvements
            </span>
            <button
              onClick={() => onNavigateToTab('factures')}
              className="text-[10px] text-slate-400 hover:text-luxury-gold transition flex items-center gap-1 cursor-pointer font-medium"
            >
              Voir Tout <ArrowUpRight size={12} />
            </button>
          </div>

          <div className="space-y-3 flex-grow">
            {recentInvoices.length > 0 ? (
              recentInvoices.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => onEditInvoice(inv.id)}
                  className="flex justify-between items-center p-3 bg-slate-50/40 hover:bg-slate-50 border border-slate-100/75 rounded-2xl text-xs transition-all cursor-pointer group"
                >
                  <div className="space-y-0.5">
                    <div className="font-mono font-bold text-slate-800 group-hover:text-luxury-gold transition">
                      {inv.invoiceNumber}
                    </div>
                    <div className="text-slate-500 font-sans text-[11px]">
                      {inv.clientInfo.name.split(' (')[0]}
                    </div>
                  </div>

                  <div className="text-right space-y-1 pl-4 flex flex-col items-end">
                    <div className="font-mono font-bold text-slate-900">{formatMoney(inv.totalTTC, inv.currency)}</div>
                    <span
                      className={`inline-block text-[9px] font-bold font-sans px-2 py-0.5 rounded-full capitalize ${
                        inv.status === 'payée'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : inv.status === 'envoyée'
                          ? 'bg-blue-50 text-blue-700 border border-blue-100'
                          : inv.status === 'en_retard'
                          ? 'bg-rose-50 text-rose-700 border border-rose-100'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {inv.status === 'en_retard' ? 'en retard' : inv.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs flex flex-col items-center gap-2">
                <FileText size={24} className="text-slate-200" />
                <p>Aucune facture enregistrée pour le moment.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
