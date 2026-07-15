import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, TrendingDown, DollarSign, Users, UserPlus, Flame, RefreshCw, Clock, Plus, FileDown, UserRound, ShoppingBag, ArrowRight, Package } from 'lucide-react';

import { useStore } from '../store';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Sparkline } from '../components/charts/Sparkline';
import { RevenueAreaChart } from '../components/charts/RevenueAreaChart';
import { CustomerBarChart } from '../components/charts/CustomerBarChart';
import { PipelineDonutChart } from '../components/charts/PipelineDonutChart';
import { generateAIInsights } from '../lib/gemini';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const kpi = useStore((state) => state.kpi);
  const customers = useStore((state) => state.customers);
  const orders = useStore((state) => state.orders);
  const activities = useStore((state) => state.activities);
  const updateKPIs = useStore((state) => state.updateKPIs);

  const [aiLoading, setAiLoading] = useState(false);
  const [insights, setInsights] = useState<{ summary: string; action: string; isMock: boolean } | null>(null);

  // Seed initial KPIs
  useEffect(() => {
    updateKPIs();
  }, [updateKPIs, customers, orders]);

  // Handle AI Insights Generation
  const fetchInsights = async (silent = false) => {
    setAiLoading(true);
    try {
      const data = await generateAIInsights(kpi, customers, orders);
      setInsights(data);
      if (!silent) {
        toast.success('AI insights regenerated successfully', {
          description: data.isMock ? 'Running locally (VITE_GEMINI_API_KEY placeholder fallback)' : 'Powered by Google Gemini 1.5 Flash.'
        });
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to generate insights');
    } finally {
      setAiLoading(false);
    }
  };

  // Generate initial insights on mount
  useEffect(() => {
    fetchInsights(true);
  }, []);

  // Derive sparkline trend from real data (last 7 entries or zeros)
  const revenuePoints = orders.filter(o => o.status !== 'Cancelled').slice(-7).map(o => o.amount);
  const customerPoints = customers.filter(c => c.status === 'Active').slice(-7).map((_, i) => i + 1);
  const leadPoints = customers.filter(c => c.status === 'Lead').slice(-7).map((_, i) => i + 1);
  const churnPoints = customers.slice(-7).map((_, i, arr) => {
    const chunk = arr.slice(0, i + 1);
    const churned = chunk.filter(c => c.status === 'Churned').length;
    return chunk.length > 0 ? parseFloat(((churned / chunk.length) * 100).toFixed(1)) : 0;
  });

  const pad = (arr: number[], fallback: number) =>
    arr.length > 0 ? arr : Array(7).fill(fallback);

  const sparklineData = {
    revenue: pad(revenuePoints, 0),
    customers: pad(customerPoints, 0),
    leads: pad(leadPoints, 0),
    churn: pad(churnPoints, 0)
  };

  // Top 5 customers by LTV
  const topCustomers = [...customers]
    .sort((a, b) => b.ltv - a.ltv)
    .slice(0, 5);

  // Last 5 orders
  const recentOrders = [...orders]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const statusColors: Record<string, string> = {
    Delivered:  'success',
    Processing: 'info',
    Pending:    'warning',
    Shipped:    'primary',
    Cancelled:  'danger',
  };

  const customerStatusColors: Record<string, string> = {
    Active:  'success',
    Lead:    'primary',
    Churned: 'danger',
  };

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left">

      {/* ── Welcome Banner ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Workspace overview</h2>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">Welcome back. Here is your pipeline health report.</p>
        </div>
      </div>

      {/* ── Quick Actions Row ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Add Customer', icon: <UserRound className="h-4 w-4" />, color: 'bg-indigo-500', onClick: () => navigate('/customers') },
          { label: 'New Order', icon: <ShoppingBag className="h-4 w-4" />, color: 'bg-violet-500', onClick: () => navigate('/orders') },
          { label: 'View Reports', icon: <FileDown className="h-4 w-4" />, color: 'bg-emerald-500', onClick: () => navigate('/orders') },
          { label: 'All Customers', icon: <Users className="h-4 w-4" />, color: 'bg-amber-500', onClick: () => navigate('/customers') },
        ].map((action) => (
          <button
            key={action.label}
            onClick={action.onClick}
            className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md shadow-sm transition-all duration-200 text-left group cursor-pointer"
          >
            <div className={`${action.color} h-9 w-9 rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform duration-200 shadow-sm`}>
              {action.icon}
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{action.label}</span>
          </button>
        ))}
      </div>

      {/* ── KPI Cards Row ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Revenue */}
        <Card className="flex flex-col justify-between h-[128px] overflow-hidden relative">
          <CardContent className="flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                <DollarSign className="h-3.5 w-3.5" />
                Revenue
              </span>
              <h3 className="text-2xl font-heading font-extrabold tracking-tight text-slate-800 dark:text-slate-50">
                ${kpi.totalRevenue.toLocaleString()}
              </h3>
            </div>
            <Sparkline data={sparklineData.revenue} isPositive={kpi.revenueGrowth >= 0} />
          </CardContent>
          <div className="flex items-center gap-1 text-[11px] font-bold mt-auto pt-2 pl-6 pb-4 border-t border-slate-50 dark:border-slate-850">
            {kpi.revenueGrowth >= 0 ? (
              <span className="text-emerald-500 flex items-center gap-0.5">
                <TrendingUp className="h-3.5 w-3.5" />
                +{kpi.revenueGrowth}%
              </span>
            ) : (
              <span className="text-rose-500 flex items-center gap-0.5">
                <TrendingDown className="h-3.5 w-3.5" />
                {kpi.revenueGrowth}%
              </span>
            )}
            <span className="text-slate-400 dark:text-slate-500 font-normal">vs last month</span>
          </div>
        </Card>

        {/* KPI 2: Active Customers */}
        <Card className="flex flex-col justify-between h-[128px] overflow-hidden relative">
          <CardContent className="flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                <Users className="h-3.5 w-3.5" />
                Active Clients
              </span>
              <h3 className="text-2xl font-heading font-extrabold tracking-tight text-slate-800 dark:text-slate-50">
                {kpi.activeCustomers}
              </h3>
            </div>
            <Sparkline data={sparklineData.customers} isPositive={kpi.customerGrowth >= 0} />
          </CardContent>
          <div className="flex items-center gap-1 text-[11px] font-bold mt-auto pt-2 pl-6 pb-4 border-t border-slate-50 dark:border-slate-850">
            {kpi.customerGrowth >= 0 ? (
              <span className="text-emerald-500 flex items-center gap-0.5">
                <TrendingUp className="h-3.5 w-3.5" />
                +{kpi.customerGrowth}%
              </span>
            ) : (
              <span className="text-rose-500 flex items-center gap-0.5">
                <TrendingDown className="h-3.5 w-3.5" />
                {kpi.customerGrowth}%
              </span>
            )}
            <span className="text-slate-400 dark:text-slate-500 font-normal">vs last month</span>
          </div>
        </Card>

        {/* KPI 3: New Leads */}
        <Card className="flex flex-col justify-between h-[128px] overflow-hidden relative">
          <CardContent className="flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                <UserPlus className="h-3.5 w-3.5" />
                New Leads
              </span>
              <h3 className="text-2xl font-heading font-extrabold tracking-tight text-slate-800 dark:text-slate-50">
                {kpi.newCustomersThisMonth}
              </h3>
            </div>
            <Sparkline data={sparklineData.leads} isPositive={kpi.newCustomerGrowth >= 0} />
          </CardContent>
          <div className="flex items-center gap-1 text-[11px] font-bold mt-auto pt-2 pl-6 pb-4 border-t border-slate-50 dark:border-slate-850">
            {kpi.newCustomerGrowth >= 0 ? (
              <span className="text-emerald-500 flex items-center gap-0.5">
                <TrendingUp className="h-3.5 w-3.5" />
                +{kpi.newCustomerGrowth}%
              </span>
            ) : (
              <span className="text-rose-500 flex items-center gap-0.5">
                <TrendingDown className="h-3.5 w-3.5" />
                {kpi.newCustomerGrowth}%
              </span>
            )}
            <span className="text-slate-400 dark:text-slate-500 font-normal">this month</span>
          </div>
        </Card>

        {/* KPI 4: Churn Rate */}
        <Card className="flex flex-col justify-between h-[128px] overflow-hidden relative">
          <CardContent className="flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                <Flame className="h-3.5 w-3.5" />
                Churn Rate
              </span>
              <h3 className="text-2xl font-heading font-extrabold tracking-tight text-slate-800 dark:text-slate-50">
                {kpi.churnRate}%
              </h3>
            </div>
            <Sparkline data={sparklineData.churn} isPositive={kpi.churnGrowth < 0} />
          </CardContent>
          <div className="flex items-center gap-1 text-[11px] font-bold mt-auto pt-2 pl-6 pb-4 border-t border-slate-50 dark:border-slate-850">
            {kpi.churnGrowth < 0 ? (
              <span className="text-emerald-500 flex items-center gap-0.5">
                <TrendingDown className="h-3.5 w-3.5" />
                {kpi.churnGrowth}%
              </span>
            ) : (
              <span className="text-rose-500 flex items-center gap-0.5">
                <TrendingUp className="h-3.5 w-3.5" />
                +{kpi.churnGrowth}%
              </span>
            )}
            <span className="text-slate-400 dark:text-slate-500 font-normal">vs last month</span>
          </div>
        </Card>
      </div>

      {/* ── Main Charts & Side AI Panel Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Analytics Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue Over Time Area Chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Revenue trajectory</CardTitle>
                <CardDescription>Monthly aggregated revenue from invoice processing.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <RevenueAreaChart />
            </CardContent>
          </Card>

          {/* Customer growth (Bar Chart) & Deal Pipeline (Donut Chart) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Acquisition & Churn</CardTitle>
                <CardDescription>Total leads converted vs churn records.</CardDescription>
              </CardHeader>
              <CardContent>
                <CustomerBarChart />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Deal pipeline status</CardTitle>
                <CardDescription>Current distributions of sales opportunities.</CardDescription>
              </CardHeader>
              <CardContent>
                <PipelineDonutChart />
              </CardContent>
            </Card>
          </div>

          {/* ── Top Customers Table ── */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <CardTitle className="text-sm font-bold">Top Customers by LTV</CardTitle>
                <CardDescription className="text-xs">Highest lifetime value clients in your pipeline.</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs gap-1.5 text-primary hover:bg-indigo-50 dark:hover:bg-indigo-950/20"
                onClick={() => navigate('/customers')}
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {topCustomers.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  No customers yet. <button className="text-primary font-semibold hover:underline" onClick={() => navigate('/customers')}>Add one →</button>
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="text-left px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Customer</th>
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Company</th>
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                      <th className="text-right px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">LTV</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                    {topCustomers.map((c, idx) => (
                      <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white font-bold text-[11px] shrink-0">
                              {c.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 dark:text-slate-100">{c.name}</p>
                              <p className="text-[10px] text-slate-400">{c.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 hidden sm:table-cell">{c.company}</td>
                        <td className="px-4 py-3">
                          <Badge variant={customerStatusColors[c.status] as any}>{c.status}</Badge>
                        </td>
                        <td className="px-6 py-3 text-right font-heading font-extrabold text-slate-800 dark:text-slate-100">
                          ${c.ltv.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          {/* ── Recent Orders Table ── */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <CardTitle className="text-sm font-bold">Recent Orders</CardTitle>
                <CardDescription className="text-xs">Latest transactions processed through the pipeline.</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs gap-1.5 text-primary hover:bg-indigo-50 dark:hover:bg-indigo-950/20"
                onClick={() => navigate('/orders')}
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {recentOrders.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  No orders yet. <button className="text-primary font-semibold hover:underline" onClick={() => navigate('/orders')}>Create one →</button>
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="text-left px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Order</th>
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden md:table-cell">Customer</th>
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
                      <th className="text-right px-6 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                    {recentOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                              <Package className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 dark:text-slate-100">{o.id}</p>
                              <p className="text-[10px] text-slate-400">{o.date}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 hidden md:table-cell">{o.customerName}</td>
                        <td className="px-4 py-3">
                          <Badge variant={statusColors[o.status] as any}>{o.status}</Badge>
                        </td>
                        <td className="px-6 py-3 text-right font-heading font-extrabold text-slate-800 dark:text-slate-100">
                          ${o.amount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: AI Insights & Activity Feed */}
        <div className="space-y-6">
          {/* AI Insights Panel */}
          <Card className="border-[hsl(var(--primary))/0.15] shadow-lg shadow-indigo-500/5 relative overflow-hidden bg-slate-50/50 dark:bg-slate-900/30">
            <div className="absolute top-0 right-0 h-24 w-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
            <CardHeader className="flex flex-row items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-primary flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-sm font-bold">AI Analytics Insights</CardTitle>
                  <CardDescription className="text-xs">Client-side Gemini generator</CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900"
                onClick={() => fetchInsights()}
                disabled={aiLoading}
                title="Regenerate insights"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4 text-xs leading-normal">
              {aiLoading ? (
                <div className="space-y-3 animate-pulse py-2 select-none">
                  <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
                  <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-5/6" />
                  <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3" />
                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-4" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3 mb-2" />
                  <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-full" />
                </div>
              ) : insights ? (
                <>
                  <p className="text-slate-600 dark:text-slate-350 font-medium">
                    {insights.summary}
                  </p>
                  <div className="h-px bg-slate-100 dark:bg-slate-850" />
                  <div className="space-y-2">
                    <h5 className="font-bold text-[10px] uppercase text-primary tracking-wider">Recommended Action</h5>
                    <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/15 border border-indigo-100/50 dark:border-indigo-900/30 rounded-xl font-medium text-slate-700 dark:text-slate-300">
                      {insights.action}
                    </div>
                  </div>
                  {insights.isMock && (
                    <span className="text-[9px] text-slate-400 dark:text-slate-550 block text-right">
                      * Running local engine fallback
                    </span>
                  )}
                </>
              ) : (
                <div className="text-center py-6 text-slate-400">
                  Click the regenerate button to compute insights.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity Feed */}
          <Card className="flex flex-col max-h-[396px]">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-50 dark:border-slate-850">
              <div>
                <CardTitle className="text-sm font-bold">Activity log</CardTitle>
                <CardDescription className="text-xs">Live events update feed</CardDescription>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 select-none">
                <Clock className="h-3.5 w-3.5 animate-pulse text-indigo-500" />
                <span>Auto-updates</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pt-4 pr-1">
              <div className="relative border-l-2 border-slate-100 dark:border-slate-800 pl-4 space-y-5">
                {activities.slice(0, 10).map((act) => {
                  const timeString = new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  return (
                    <div key={act.id} className="relative text-xs text-left">
                      <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-700 ring-4 ring-white dark:ring-slate-900" />
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{act.title}</span>
                        <span className="text-[10px] text-slate-400 font-semibold shrink-0">{timeString}</span>
                      </div>
                      <p className="text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">{act.description}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
