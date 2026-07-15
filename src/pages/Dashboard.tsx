import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  UserPlus, 
  Flame, 
  RefreshCw, 
  Clock, 
  Plus, 
  ArrowRight, 
  Package, 
  Activity as ActivityIcon, 
  Percent, 
  ShieldCheck, 
  HeartHandshake,
  Target,
  Cpu
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const kpi = useStore((state) => state.kpi);
  const customers = useStore((state) => state.customers);
  const orders = useStore((state) => state.orders);
  const activities = useStore((state) => state.activities);
  const teamReps = useStore((state) => state.teamReps);
  const updateKPIs = useStore((state) => state.updateKPIs);

  const [aiLoading, setAiLoading] = useState(false);
  const [insights, setInsights] = useState<{ summary: string; action: string; isMock: boolean } | null>(null);

  // Seed metrics on mount
  useEffect(() => {
    updateKPIs();
  }, [updateKPIs]);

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

  useEffect(() => {
    fetchInsights(true);
  }, []);

  // Derive sparkline trend points based on mock data distribution
  const revenuePoints = [220000, 240000, 235000, 255000, 270000, 260000, kpi.totalRevenue];
  const mrrPoints = [38000, 40000, 41000, 42500, 44000, 43800, kpi.mrr];
  const arrPoints = [456000, 480000, 492000, 510000, 528000, 525600, kpi.arr];
  const activeCustPoints = [14, 15, 16, 16, 17, 18, kpi.activeCustomers];
  const activeSubPoints = [12, 13, 14, 14, 15, 16, kpi.activeSubscriptions];
  const churnPoints = [6.8, 6.2, 5.8, 5.5, 5.4, 5.3, kpi.churnRate];
  const ltvPoints = [30000, 31200, 32500, 33000, 34000, 34200, kpi.ltv];
  const arpuPoints = [2400, 2500, 2600, 2700, 2800, 2820, kpi.arpu];
  const convPoints = [58.2, 60.4, 61.2, 62.5, 63.8, 64.0, kpi.conversionRate];
  const leadsPoints = [3, 4, 4, 3, 5, 4, kpi.newCustomersThisMonth];
  const openDealsPoints = [12, 14, 15, 16, 17, 17, kpi.openDeals];
  const closedDealsPoints = [8, 9, 10, 11, 12, 12, kpi.closedDeals];

  const topCustomers = [...customers].sort((a, b) => b.ltv - a.ltv).slice(0, 5);
  const recentOrders = [...orders].slice(0, 5);
  const upcomingRenewals = customers
    .filter(c => c.subscriptionStatus === 'Active' || c.subscriptionStatus === 'At Risk')
    .sort((a, b) => (a.renewalDate || '').localeCompare(b.renewalDate || ''))
    .slice(0, 5);

  const statusColors: Record<string, string> = {
    Pending: 'warning',
    Processing: 'primary',
    Shipped: 'info',
    Delivered: 'success',
    Cancelled: 'danger'
  };

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left select-none bg-slate-50">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Executive Dashboard</h2>
          <p className="text-sm text-slate-500 mt-0.5 font-sans">CEO Command Center. Overview of revenue vectors, conversion metrics, and pipeline value.</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" className="gap-2 h-10 px-3.5" onClick={() => fetchInsights()}>
            <RefreshCw className={`h-4 w-4 ${aiLoading ? 'animate-spin' : ''}`} />
            <span>Sync AI Insights</span>
          </Button>
          <Button className="gap-1.5 h-10 px-4 shadow-lg shadow-indigo-500/10 animate-pulse-subtle" onClick={() => navigate('/pipeline')}>
            <Plus className="h-4 w-4 shrink-0" />
            <span>Manage Deals</span>
          </Button>
        </div>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {[
          { label: 'Sales Funnel', icon: <Target className="h-4.5 w-4.5" />, color: 'bg-indigo-500 shadow-indigo-500/10', onClick: () => navigate('/pipeline') },
          { label: 'Billing Invoices', icon: <DollarSign className="h-4.5 w-4.5" />, color: 'bg-emerald-500 shadow-emerald-500/10', onClick: () => navigate('/billing') },
          { label: 'Automated Workflows', icon: <Cpu className="h-4.5 w-4.5" />, color: 'bg-violet-500 shadow-violet-500/10', onClick: () => navigate('/automations') },
          { label: 'Communications', icon: <ActivityIcon className="h-4.5 w-4.5" />, color: 'bg-amber-500 shadow-amber-500/10', onClick: () => navigate('/communication') }
        ].map((item) => (
          <button
            key={item.label}
            onClick={item.onClick}
            className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-350 hover:shadow-md shadow-sm transition-all duration-150 text-left group cursor-pointer"
          >
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform duration-150 ${item.color} shadow-md`}>
              {item.icon}
            </div>
            <span className="text-xs font-bold text-slate-700">{item.label}</span>
          </button>
        ))}
      </div>

      {/* 12 Premium KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Revenue */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5 text-indigo-500" /> Total Revenue
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                ${kpi.totalRevenue.toLocaleString()}
              </h3>
            </div>
            <Sparkline data={revenuePoints} isPositive={kpi.revenueGrowth >= 0} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +{kpi.revenueGrowth}%
            </span>
            <span className="text-slate-500 font-normal">vs last quarter</span>
          </div>
        </Card>

        {/* KPI 2: MRR */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5 text-indigo-500" /> MRR (SaaS)
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                ${kpi.mrr.toLocaleString()}
              </h3>
            </div>
            <Sparkline data={mrrPoints} isPositive={kpi.mrrGrowth >= 0} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +{kpi.mrrGrowth}%
            </span>
            <span className="text-slate-500 font-normal">monthly contract recurring</span>
          </div>
        </Card>

        {/* KPI 3: ARR */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5 text-indigo-500" /> ARR (Run rate)
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                ${kpi.arr.toLocaleString()}
              </h3>
            </div>
            <Sparkline data={arrPoints} isPositive={kpi.arrGrowth >= 0} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +{kpi.arrGrowth}%
            </span>
            <span className="text-slate-500 font-normal">projected yearly run-rate</span>
          </div>
        </Card>

        {/* KPI 4: Active Clients */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-violet-500" /> Active Customers
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                {kpi.activeCustomers}
              </h3>
            </div>
            <Sparkline data={activeCustPoints} isPositive={kpi.customerGrowth >= 0} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +{kpi.customerGrowth}%
            </span>
            <span className="text-slate-500 font-normal">unique business tenants</span>
          </div>
        </Card>

        {/* KPI 5: Active Subscriptions */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-violet-500" /> Active Plans
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                {kpi.activeSubscriptions}
              </h3>
            </div>
            <Sparkline data={activeSubPoints} isPositive={kpi.activeSubscriptionsGrowth >= 0} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +{kpi.activeSubscriptionsGrowth}%
            </span>
            <span className="text-slate-500 font-normal">active paid subscriptions</span>
          </div>
        </Card>

        {/* KPI 6: Churn Rate */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-rose-500" /> Churn Rate
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                {kpi.churnRate}%
              </h3>
            </div>
            <Sparkline data={churnPoints} isPositive={kpi.churnGrowth < 0} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingDown className="h-3.5 w-3.5" /> {kpi.churnGrowth}%
            </span>
            <span className="text-slate-500 font-normal">cancellation vector ratio</span>
          </div>
        </Card>

        {/* KPI 7: LTV */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <HeartHandshake className="h-3.5 w-3.5 text-emerald-500" /> Avg Client LTV
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                ${kpi.ltv.toLocaleString()}
              </h3>
            </div>
            <Sparkline data={ltvPoints} isPositive={true} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +8.4%
            </span>
            <span className="text-slate-500 font-normal">projected contract lifetime value</span>
          </div>
        </Card>

        {/* KPI 8: ARPU */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Percent className="h-3.5 w-3.5 text-emerald-500" /> Avg ARPU
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                ${kpi.arpu.toLocaleString()}/mo
              </h3>
            </div>
            <Sparkline data={arpuPoints} isPositive={true} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +5.2%
            </span>
            <span className="text-slate-500 font-normal">avg contract value per seat</span>
          </div>
        </Card>

        {/* KPI 9: Conversion Rate */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Percent className="h-3.5 w-3.5 text-amber-500" /> Close ratio
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                {kpi.conversionRate}%
              </h3>
            </div>
            <Sparkline data={convPoints} isPositive={kpi.conversionRate >= 60} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +2.1%
            </span>
            <span className="text-slate-500 font-normal">opportunities to closed won</span>
          </div>
        </Card>

        {/* KPI 10: New Leads */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <UserPlus className="h-3.5 w-3.5 text-amber-500" /> New Leads
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                {kpi.newCustomersThisMonth}
              </h3>
            </div>
            <Sparkline data={leadsPoints} isPositive={kpi.newCustomerGrowth >= 0} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="h-3.5 w-3.5" /> +{kpi.newCustomerGrowth}%
            </span>
            <span className="text-slate-500 font-normal">funnel entries this month</span>
          </div>
        </Card>

        {/* KPI 11: Open Deals */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-sky-500" /> Open Opportunities
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                {kpi.openDeals}
              </h3>
            </div>
            <Sparkline data={openDealsPoints} isPositive={true} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-indigo-600 font-bold">
              ${kpi.pipelineValue.toLocaleString()}
            </span>
            <span className="text-slate-500 font-normal">active pipeline value</span>
          </div>
        </Card>

        {/* KPI 12: Closed Deals */}
        <Card className="flex flex-col justify-between h-[135px] relative overflow-hidden group hover:border-indigo-400">
          <CardContent className="pt-4 flex justify-between items-start w-full">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-500" /> Closed Contracts
              </span>
              <h3 className="text-xl font-heading font-extrabold tracking-tight text-slate-900">
                {kpi.closedDeals}
              </h3>
            </div>
            <Sparkline data={closedDealsPoints} isPositive={true} />
          </CardContent>
          <div className="flex items-center justify-between text-[10px] font-bold mt-auto pt-2 px-5 pb-3 border-t border-slate-100 bg-slate-50">
            <span className="text-emerald-600 font-bold">84% Success</span>
            <span className="text-slate-500 font-normal">conversion target reached</span>
          </div>
        </Card>

      </div>

      {/* Main Charts & Side AI Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Analytics Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue Trajectory area chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Revenue Aggregation Trajectory</CardTitle>
                <CardDescription>Aggregate monthly contract value collections.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <RevenueAreaChart />
            </CardContent>
          </Card>

          {/* Double Bar Acquisition & Funnel Pie charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Customer acquisition checks</CardTitle>
                <CardDescription>Funnel logs: new conversions vs churn cancellations.</CardDescription>
              </CardHeader>
              <CardContent>
                <CustomerBarChart />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Open Funnel Distributions</CardTitle>
                <CardDescription>Deals stage density levels across pipeline columns.</CardDescription>
              </CardHeader>
              <CardContent>
                <PipelineDonutChart />
              </CardContent>
            </Card>
          </div>

          {/* Recent Orders table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <CardTitle className="text-sm font-bold">Recent Orders</CardTitle>
                <CardDescription className="text-xs">Latest subscription transactions.</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs gap-1.5 text-primary hover:bg-indigo-50"
                onClick={() => navigate('/orders')}
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {recentOrders.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No orders yet. <button className="text-primary font-semibold hover:underline" onClick={() => navigate('/orders')}>Create one →</button>
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold">
                      <th className="text-left px-6 py-3">Order</th>
                      <th className="text-left px-4 py-3 hidden md:table-cell">Customer</th>
                      <th className="text-left px-4 py-3">Status</th>
                      <th className="text-right px-6 py-3">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="h-8.5 w-8.5 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                              <Package className="h-3.5 w-3.5 text-slate-500" />
                            </div>
                            <div className="text-left">
                              <p className="font-bold text-slate-800">{o.id}</p>
                              <p className="text-[10px] text-slate-500 font-medium">{o.date}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700 font-bold text-left">{o.customerName}</td>
                        <td className="px-4 py-3.5 text-left">
                          <Badge variant={statusColors[o.status] as any}>{o.status}</Badge>
                        </td>
                        <td className="px-6 py-3.5 text-right font-heading font-extrabold text-slate-800">
                          ${o.amount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          {/* Top Customers Table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <CardTitle className="text-sm font-bold">Top Enterprise Clients by LTV</CardTitle>
                <CardDescription className="text-xs">Highest contract value accounts.</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs gap-1.5 text-primary hover:bg-indigo-50"
                onClick={() => navigate('/customers')}
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-semibold">
                    <th className="text-left px-6 py-3">Client details</th>
                    <th className="text-left px-4 py-3 hidden sm:table-cell">Country & Plan</th>
                    <th className="text-left px-4 py-3">Health Score</th>
                    <th className="text-right px-6 py-3">Contract Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {topCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <img src={c.avatar} alt={c.name} className="h-8.5 w-8.5 rounded-xl border border-slate-200 shrink-0" />
                          <div className="text-left">
                            <p className="font-bold text-slate-800">{c.name}</p>
                            <p className="text-[10px] text-slate-500 font-medium">{c.company}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-left hidden sm:table-cell">
                        <p className="font-semibold text-slate-700">{c.country}</p>
                        <span className="text-[9px] font-bold text-primary">{c.plan} Plan</span>
                      </td>
                      <td className="px-4 py-3.5 text-left">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden shrink-0">
                            <div 
                              className={`h-full rounded-full ${
                                (c.healthScore || 0) >= 80 ? 'bg-emerald-500' : (c.healthScore || 0) >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                              }`}
                              style={{ width: `${c.healthScore || 0}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-700 text-[10px]">{c.healthScore}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-right font-heading font-extrabold text-slate-800">
                        ${c.ltv.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: AI Panel & Quick Lists */}
        <div className="space-y-6">
          {/* AI Insights panel */}
          <Card className="border-[hsl(var(--primary))/0.15] shadow-lg shadow-indigo-500/5 relative overflow-hidden bg-slate-50/50">
            <div className="absolute top-0 right-0 h-24 w-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
            <CardHeader className="flex flex-row items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-indigo-505 text-white flex items-center justify-center bg-indigo-500 shadow-lg shadow-indigo-500/20">
                  <Sparkles className="h-4.5 w-4.5" />
                </div>
                <div className="text-left">
                  <CardTitle className="text-sm font-bold">AI Analytics Insights</CardTitle>
                  <CardDescription className="text-xs">Google Gemini 1.5 Flash Client</CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-slate-400 hover:text-slate-700 border border-slate-200 bg-white"
                onClick={() => fetchInsights()}
                disabled={aiLoading}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4 text-xs leading-normal">
              {aiLoading ? (
                <div className="space-y-3 animate-pulse py-2 select-none">
                  <div className="h-3.5 bg-slate-200 rounded-md w-full" />
                  <div className="h-3.5 bg-slate-200 rounded-md w-5/6" />
                  <div className="h-3.5 bg-slate-200 rounded-md w-2/3" />
                  <div className="h-px bg-slate-100 my-4" />
                  <div className="h-8 bg-slate-200 rounded-lg w-full" />
                </div>
              ) : insights ? (
                <>
                  <p className="text-slate-650 font-medium text-left">
                    {insights.summary}
                  </p>
                  <div className="h-px bg-slate-100" />
                  <div className="space-y-2 text-left">
                    <h5 className="font-bold text-[9px] uppercase text-primary tracking-wider">Recommended Action</h5>
                    <div className="p-3 bg-indigo-50/30 border border-indigo-100/50 rounded-xl font-medium text-slate-700 leading-relaxed">
                      {insights.action}
                    </div>
                  </div>
                  {insights.isMock && (
                    <span className="text-[9px] text-slate-400 block text-right font-medium">
                      * Running local engine fallback
                    </span>
                  )}
                </>
              ) : (
                <div className="text-center py-6 text-slate-505">
                  Click check sync to calculate live insights.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity Feed */}
          <Card className="flex flex-col max-h-[396px]">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100">
              <div className="text-left">
                <CardTitle className="text-sm font-bold">Activity log</CardTitle>
                <CardDescription className="text-xs">Live events update feed</CardDescription>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 select-none">
                <Clock className="h-3.5 w-3.5 animate-pulse text-indigo-500" />
                <span>Auto-updates</span>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pt-4 pr-1">
              <div className="relative border-l-2 border-slate-100 pl-4 space-y-5">
                {activities.slice(0, 10).map((act) => {
                  const timeString = new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  return (
                    <div key={act.id} className="relative text-xs text-left">
                      <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-slate-300 ring-4 ring-white" />
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold text-slate-800">{act.title}</span>
                        <span className="text-[10px] text-slate-550 font-semibold shrink-0">{timeString}</span>
                      </div>
                      <p className="text-slate-500 mt-0.5 leading-relaxed">{act.description}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming renewals widget list */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold">Upcoming renewals</CardTitle>
              <CardDescription className="text-xs">Active subscription end-dates.</CardDescription>
            </CardHeader>
            <CardContent className="pt-3 divide-y divide-slate-100">
              {upcomingRenewals.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-3 text-xs">
                  <div className="text-left">
                    <p className="font-bold text-slate-800">{item.company}</p>
                    <span className="text-[9px] text-slate-550 block font-semibold mt-0.5 font-sans">Expires: {item.renewalDate}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-heading font-extrabold text-slate-700">${item.mrr?.toLocaleString()}/mo</p>
                    <Badge variant={(item.healthScore || 0) >= 80 ? 'success' : (item.healthScore || 0) >= 50 ? 'warning' : 'danger'} className="text-[8px] py-0 px-1 rounded block text-center mt-0.5">
                      {item.healthScore}% health
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Team performance quotas summary widget */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold">Rep Performance Summary</CardTitle>
              <CardDescription className="text-xs">Quota closures vs targets.</CardDescription>
            </CardHeader>
            <CardContent className="pt-3 space-y-3.5">
              {teamReps.slice(0, 3).map((rep) => {
                const percent = Math.round((rep.revenue / rep.quota) * 100);
                return (
                  <div key={rep.name} className="space-y-1.5 text-xs text-left">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-700">{rep.name}</span>
                      <span className="font-semibold text-slate-550">{percent}% quota</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(percent, 100)}%` }} />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
