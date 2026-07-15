import React, { useState } from 'react';
import { useStore } from '../store';
import { DollarSign, ShieldCheck, AlertOctagon, HelpCircle, TrendingUp, Sparkles, RefreshCw, FileText } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';

export const Billing: React.FC = () => {
  const billingInvoices = useStore((state) => state.billingInvoices);
  const customers = useStore((state) => state.customers);
  const [activeGateway, setActiveGateway] = useState<'Stripe' | 'Chargebee' | 'Razorpay'>('Stripe');

  const filteredInvoices = billingInvoices.filter(inv => inv.gateway === activeGateway);

  // Derive metrics
  const totalProcessed = filteredInvoices
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const failedCount = filteredInvoices.filter(inv => inv.status === 'Failed').length;
  const failedVolume = filteredInvoices
    .filter(inv => inv.status === 'Failed')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const refundVolume = filteredInvoices
    .filter(inv => inv.status === 'Refunded')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const statusColors: Record<string, string> = {
    Paid: 'success',
    Failed: 'danger',
    Refunded: 'warning',
    Pending: 'primary'
  };

  const renewals = customers
    .filter(c => c.subscriptionStatus === 'Active' || c.subscriptionStatus === 'At Risk')
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left select-none bg-slate-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">Billing & gateways</h2>
          <p className="text-sm text-slate-400 mt-0.5 font-sans">Control external subscription webhooks, sync invoices, and verify collections.</p>
        </div>

        {/* Gateway Selection Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0 border border-slate-200/50">
          {(['Stripe', 'Chargebee', 'Razorpay'] as const).map((gateway) => (
            <button
              key={gateway}
              onClick={() => setActiveGateway(gateway)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeGateway === gateway
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-400 hover:text-slate-650'
              }`}
            >
              {gateway}
            </button>
          ))}
        </div>
      </div>

      {/* Gateway Integration Banner */}
      <div className="p-5 border border-indigo-100 bg-indigo-50/20 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/10">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-800">
              Live Webhook Sync active for {activeGateway}
            </h4>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-xl font-sans">
              Automatic payment reconciliations and renewals are synced dynamically. Security tokens rotated 12 hours ago. Connection health: 100%.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success">Connected</Badge>
          <button className="p-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl shrink-0 cursor-pointer shadow-xs">
            <RefreshCw className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Grid Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="flex flex-col justify-between h-[120px]">
          <CardContent className="pt-4 flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Processed Volume</span>
              <h3 className="text-2xl font-heading font-extrabold text-slate-800">
                ${totalProcessed.toLocaleString()}
              </h3>
            </div>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
          </CardContent>
          <div className="px-6 pb-3 text-[10px] text-slate-400 border-t border-slate-50 pt-2 font-medium">
            <span className="text-emerald-500 font-bold">+12% </span> volume change vs Q1
          </div>
        </Card>

        <Card className="flex flex-col justify-between h-[120px]">
          <CardContent className="pt-4 flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Failed payments</span>
              <h3 className="text-2xl font-heading font-extrabold text-slate-800">
                {failedCount}
              </h3>
            </div>
            <div className="h-8 w-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <AlertOctagon className="h-4.5 w-4.5" />
            </div>
          </CardContent>
          <div className="px-6 pb-3 text-[10px] text-slate-400 border-t border-slate-50 pt-2 font-medium">
            Volume: <span className="font-bold text-rose-500">${failedVolume.toLocaleString()}</span> (resolved by dunning)
          </div>
        </Card>

        <Card className="flex flex-col justify-between h-[120px]">
          <CardContent className="pt-4 flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Refunds Volume</span>
              <h3 className="text-2xl font-heading font-extrabold text-slate-800">
                ${refundVolume.toLocaleString()}
              </h3>
            </div>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <HelpCircle className="h-4.5 w-4.5" />
            </div>
          </CardContent>
          <div className="px-6 pb-3 text-[10px] text-slate-400 border-t border-slate-50 pt-2 font-medium">
            Refund rate: <span className="font-bold text-amber-500">0.8%</span> (industry standard: &lt;2%)
          </div>
        </Card>

        <Card className="flex flex-col justify-between h-[120px]">
          <CardContent className="pt-4 flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dunning recovery</span>
              <h3 className="text-2xl font-heading font-extrabold text-slate-800">
                84.2%
              </h3>
            </div>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
          </CardContent>
          <div className="px-6 pb-3 text-[10px] text-slate-400 border-t border-slate-50 pt-2 font-medium">
            Saved <span className="font-bold text-primary">$4,500 MRR</span> through retries
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Invoice logs */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold">Recent Billing Transactions</CardTitle>
              <CardDescription className="text-xs">Direct webhook records synced from {activeGateway}.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-slate-400 font-semibold">
                      <th className="px-6 py-3.5 text-left">Invoice ID</th>
                      <th className="px-4 py-3.5 text-left">Customer</th>
                      <th className="px-4 py-3.5 text-left">Status</th>
                      <th className="px-4 py-3.5 text-left">Date</th>
                      <th className="px-6 py-3.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400 font-medium">
                          No transactions found on this gateway.
                        </td>
                      </tr>
                    ) : (
                      filteredInvoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-3.5 font-bold text-slate-800 flex items-center gap-2">
                            <FileText className="h-3.5 w-3.5 text-slate-450 shrink-0" />
                            {inv.id}
                          </td>
                          <td className="px-4 py-3.5 text-slate-700 font-bold">{inv.customerName}</td>
                          <td className="px-4 py-3.5">
                            <Badge variant={statusColors[inv.status] as any}>{inv.status}</Badge>
                          </td>
                          <td className="px-4 py-3.5 text-slate-400 font-medium">{inv.date}</td>
                          <td className="px-6 py-3.5 text-right font-heading font-extrabold text-slate-800">
                            ${inv.amount.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Upcoming Renewals */}
        <div>
          <Card className="h-full">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold">Upcoming renewals</CardTitle>
              <CardDescription className="text-xs">Next 30 days active subscriptions.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 divide-y divide-slate-50">
              {renewals.map((c) => (
                <div key={c.id} className="flex justify-between items-center py-3.5 text-xs">
                  <div>
                    <p className="font-bold text-slate-800">{c.company}</p>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-0.5 font-sans">
                      Renewal: {c.renewalDate}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-heading font-extrabold text-slate-800">
                      ${c.mrr?.toLocaleString()}/mo
                    </p>
                    <span className="px-2 py-0.5 bg-indigo-50 text-primary text-[9px] font-bold rounded block mt-0.5 text-center">
                      {c.plan}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Billing;
