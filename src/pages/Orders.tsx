import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, ChevronDown, ChevronUp, Trash2, Calendar, ClipboardList, LayoutGrid, Printer, RefreshCcw, HelpCircle, Sparkles, DollarSign, Package, Clock3, CheckCircle2 } from 'lucide-react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useStore } from '../store';
import type { Order, OrderStatus } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Dialog } from '../components/ui/Dialog';

// ==========================================
// DRAGGABLE KANBAN CARD
// ==========================================
interface KanbanCardProps {
  order: Order;
  onGenerateInvoice: (order: Order) => void;
}

const KanbanCard: React.FC<KanbanCardProps> = ({ order, onGenerateInvoice }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: order.id
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 100 : 1
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl shadow-xs hover:shadow-md cursor-grab active:cursor-grabbing transition-all select-none group text-left space-y-3"
    >
      <div className="flex justify-between items-center">
        <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">{order.id}</span>
        <span className="font-heading font-extrabold text-xs text-primary">${order.amount.toLocaleString()}</span>
      </div>
      <div>
        <p className="font-semibold text-slate-700 dark:text-slate-300 text-xs truncate">{order.customerName}</p>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium block mt-0.5">{order.date}</span>
      </div>
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex justify-between items-center" onClick={(e) => e.stopPropagation()}>
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2 text-[10px] rounded-lg cursor-pointer"
          onClick={() => onGenerateInvoice(order)}
        >
          Invoice
        </Button>
      </div>
    </div>
  );
};

// ==========================================
// DROPPABLE KANBAN COLUMN
// ==========================================
interface KanbanColumnProps {
  id: OrderStatus;
  title: string;
  orders: Order[];
  onGenerateInvoice: (order: Order) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ id, title, orders, onGenerateInvoice }) => {
  const { setNodeRef, isOver } = useDroppable({
    id
  });

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Pending': return 'border-amber-400 dark:border-amber-500/50 bg-amber-50/5 dark:bg-amber-950/5';
      case 'Processing': return 'border-sky-400 dark:border-sky-500/50 bg-sky-50/5 dark:bg-sky-950/5';
      case 'Shipped': return 'border-purple-400 dark:border-purple-500/50 bg-purple-50/5 dark:bg-purple-950/5';
      case 'Delivered': return 'border-emerald-400 dark:border-emerald-500/50 bg-emerald-50/5 dark:bg-emerald-950/5';
      case 'Cancelled': return 'border-rose-400 dark:border-rose-500/50 bg-rose-50/5 dark:bg-rose-950/5';
    }
  };

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col gap-3 p-4 rounded-2xl border min-h-[500px] w-full transition-colors duration-150 ${
        isOver ? 'bg-indigo-50/20 dark:bg-indigo-950/10 border-indigo-200' : 'bg-slate-50/50 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between pb-1 select-none">
        <span className="font-heading font-bold text-xs tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full border ${getStatusColor(id)}`} />
          {title}
        </span>
        <Badge variant="neutral" className="px-2 py-0.5 rounded-md font-bold text-[10px]">
          {orders.length}
        </Badge>
      </div>

      <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[550px] pr-1">
        {orders.length === 0 ? (
          <div className="py-8 text-center text-[10px] text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl select-none">
            Drop cards here
          </div>
        ) : (
          orders.map((order) => (
            <KanbanCard key={order.id} order={order} onGenerateInvoice={onGenerateInvoice} />
          ))
        )}
      </div>
    </div>
  );
};

// ==========================================
// ORDERS COMPONENT
// ==========================================
export const Orders: React.FC = () => {
  const location = useLocation();
  const orders = useStore((state) => state.orders);
  const deleteOrder = useStore((state) => state.deleteOrder);
  const undoDeleteOrder = useStore((state) => state.undoDeleteOrder);
  const updateOrderStatus = useStore((state) => state.updateOrderStatus);

  // States
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [expandedOrderIds, setExpandedOrderIds] = useState<string[]>([]);

  // Modals
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Deep link checks (e.g. searching specific order)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (id) {
      setSearch(id);
      const match = orders.find(o => o.id === id);
      if (match) {
        setExpandedOrderIds([id]);
      }
    }
  }, [location.search, orders]);

  // Filtered Orders
  const filteredOrders = React.useMemo(() => {
    return orders.filter((o) => {
      const term = search.toLowerCase().trim();
      const matchesSearch =
        o.id.toLowerCase().includes(term) ||
        o.customerName.toLowerCase().includes(term) ||
        o.customerEmail.toLowerCase().includes(term);

      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;

      let matchesDate = true;
      if (startDate) {
        matchesDate = matchesDate && o.date >= startDate;
      }
      if (endDate) {
        matchesDate = matchesDate && o.date <= endDate;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, search, statusFilter, startDate, endDate]);

  const handleToggleExpand = (id: string) => {
    setExpandedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((oId) => oId !== id) : [...prev, id]
    );
  };

  // Status Change optimistic toggle
  const handleStatusChange = (id: string, nextStatus: OrderStatus) => {
    updateOrderStatus(id, nextStatus);
    toast.success(`Order ${id} status updated`, {
      description: `New status: ${nextStatus}`
    });
  };

  // Delete Order with 5-second undo toast
  const handleDeleteOrder = (id: string) => {
    deleteOrder(id);
    setDeleteConfirmId(null);

    toast('Order deleted', {
      description: `Successfully removed order ${id}.`,
      duration: 5000,
      action: {
        label: 'Undo',
        onClick: () => {
          undoDeleteOrder();
          toast.success('Order restored');
        }
      }
    });
  };

  // Drag and drop event handle
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const orderId = active.id as string;
    const targetStatus = over.id as OrderStatus;

    const order = orders.find((o) => o.id === orderId);
    if (order && order.status !== targetStatus) {
      handleStatusChange(orderId, targetStatus);
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Processing': return 'info';
      case 'Shipped': return 'primary';
      case 'Delivered': return 'success';
      case 'Cancelled': return 'danger';
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left relative">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Orders pipeline</h2>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">Control billing operations, processing statuses, and printable invoices.</p>
        </div>

        {/* View Switch Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-850 p-1 rounded-xl">
          <Button
            variant={viewMode === 'table' ? 'primary' : 'ghost'}
            className="h-8 px-3 rounded-lg text-xs gap-1 cursor-pointer"
            onClick={() => setViewMode('table')}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            List
          </Button>
          <Button
            variant={viewMode === 'kanban' ? 'primary' : 'ghost'}
            className="h-8 px-3 rounded-lg text-xs gap-1 cursor-pointer"
            onClick={() => setViewMode('kanban')}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Kanban Board
          </Button>
        </div>
      </div>

      {/* ── Summary Stats Bar ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Orders',
            value: orders.length,
            icon: <Package className="h-5 w-5" />,
            bg: 'bg-indigo-50 dark:bg-indigo-950/30',
            iconColor: 'text-indigo-600 dark:text-indigo-400',
            border: 'border-indigo-100 dark:border-indigo-900/40'
          },
          {
            label: 'Pending',
            value: orders.filter(o => o.status === 'Pending' || o.status === 'Processing').length,
            icon: <Clock3 className="h-5 w-5" />,
            bg: 'bg-amber-50 dark:bg-amber-950/30',
            iconColor: 'text-amber-600 dark:text-amber-400',
            border: 'border-amber-100 dark:border-amber-900/40'
          },
          {
            label: 'Delivered',
            value: orders.filter(o => o.status === 'Delivered').length,
            icon: <CheckCircle2 className="h-5 w-5" />,
            bg: 'bg-emerald-50 dark:bg-emerald-950/30',
            iconColor: 'text-emerald-600 dark:text-emerald-400',
            border: 'border-emerald-100 dark:border-emerald-900/40'
          },
          {
            label: 'Total Revenue',
            value: '$' + orders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + o.amount, 0).toLocaleString(),
            icon: <DollarSign className="h-5 w-5" />,
            bg: 'bg-violet-50 dark:bg-violet-950/30',
            iconColor: 'text-violet-600 dark:text-violet-400',
            border: 'border-violet-100 dark:border-violet-900/40'
          },
        ].map((stat) => (
          <div key={stat.label} className={`flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border ${stat.border} shadow-sm`}>
            <div className={`${stat.bg} ${stat.iconColor} h-11 w-11 rounded-xl flex items-center justify-center shrink-0`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-2xl font-heading font-extrabold text-slate-800 dark:text-slate-100">{stat.value}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters (only show when not in Kanban, or show compact search) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-grow max-w-xs">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer..."
            className="w-full h-10 pl-10 pr-4 text-xs bg-white dark:bg-slate-900 border border-[hsl(var(--border))] rounded-xl outline-none focus:border-primary"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Status dropdown */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-2 text-xs bg-white dark:bg-slate-900 border border-[hsl(var(--border))] rounded-lg outline-none cursor-pointer"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {/* Date range filters */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-slate-400">From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-9 px-2 bg-white dark:bg-slate-900 border border-[hsl(var(--border))] rounded-lg outline-none text-[11px]"
            />
            <span className="font-semibold text-slate-400">To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-9 px-2 bg-white dark:bg-slate-900 border border-[hsl(var(--border))] rounded-lg outline-none text-[11px]"
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'table' ? (
        /* List View (Table Layout) */
        <div className="border border-[hsl(var(--border))] rounded-2xl bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs select-none">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/30 text-slate-400 font-semibold border-b border-slate-100 dark:border-slate-800">
                  <th className="p-4 w-10"></th>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Amount</th>
                  <th className="p-4 w-32 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-slate-450 font-medium">
                      No matching order records found.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => {
                    const isExpanded = expandedOrderIds.includes(o.id);
                    return (
                      <React.Fragment key={o.id}>
                        {/* Main row */}
                        <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors">
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleToggleExpand(o.id)}
                              className="text-slate-400 hover:text-slate-700 outline-none cursor-pointer"
                            >
                              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </button>
                          </td>
                          <td className="p-4 font-bold text-slate-800 dark:text-slate-200">{o.id}</td>
                          <td className="p-4">
                            <div className="text-slate-700 dark:text-slate-300 font-bold">{o.customerName}</div>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{o.customerEmail}</div>
                          </td>
                          <td className="p-4 text-slate-450">{o.date}</td>
                          <td className="p-4" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={o.status}
                              onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                              className={`h-7 px-2 font-bold text-[10px] rounded-lg border cursor-pointer outline-none ${
                                o.status === 'Delivered' ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/20' :
                                o.status === 'Cancelled' ? 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/20' :
                                o.status === 'Shipped' ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/20' :
                                o.status === 'Processing' ? 'bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-950/20' :
                                'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20'
                              }`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="p-4 text-right font-heading font-extrabold text-slate-850 dark:text-slate-200">
                            ${o.amount.toLocaleString()}
                          </td>
                          <td className="p-4 flex items-center justify-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 text-[10px] rounded-lg font-bold"
                              onClick={() => setInvoiceOrder(o)}
                            >
                              Invoice
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-slate-400 hover:text-rose-500 rounded-lg"
                              onClick={() => setDeleteConfirmId(o.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>

                        {/* Expandable Stepper timeline */}
                        {isExpanded && (
                          <tr className="bg-slate-50/50 dark:bg-slate-950/10">
                            <td colSpan={7} className="p-5 border-y border-slate-100 dark:border-slate-800/60">
                              <div className="flex flex-col gap-3 max-w-xl mx-auto">
                                <h5 className="font-bold text-[10px] uppercase text-slate-400 tracking-wider">Order Journey Timeline</h5>
                                <div className="flex items-center justify-between relative mt-2 pb-2">
                                  {/* Line guide */}
                                  <div className="absolute left-3 right-3 top-4 h-0.5 bg-slate-200 dark:bg-slate-800 -z-10" />

                                  {/* Steps */}
                                  {['Pending', 'Processing', 'Shipped', 'Delivered'].map((step, index) => {
                                    const historyMatch = o.history.find(h => h.status === step);
                                    const hasPassed = !!historyMatch;
                                    const dateStr = historyMatch ? new Date(historyMatch.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
                                    return (
                                      <div key={step} className="flex flex-col items-center gap-1.5 z-10">
                                        <div className={`h-8 w-8 rounded-full border-2 flex items-center justify-center font-bold text-xs shadow-sm transition-colors ${
                                          hasPassed
                                            ? 'bg-primary border-primary text-white'
                                            : 'bg-white dark:bg-slate-900 border-slate-250 dark:border-slate-800 text-slate-400'
                                        }`}>
                                          {index + 1}
                                        </div>
                                        <span className={`text-[10px] font-bold ${hasPassed ? 'text-slate-800 dark:text-slate-250' : 'text-slate-400'}`}>
                                          {step}
                                        </span>
                                        {dateStr && (
                                          <span className="text-[8px] text-slate-400 font-semibold">{dateStr}</span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                                {o.status === 'Cancelled' && (
                                  <div className="p-3 bg-red-50/30 border border-red-100 dark:bg-red-950/10 dark:border-red-900/30 rounded-xl text-[10px] text-red-500 font-semibold text-center">
                                    This order was cancelled on {o.history.find(h => h.status === 'Cancelled')?.timestamp.split('T')[0] || ''}.
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Kanban View */
        <DndContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as OrderStatus[]).map((status) => {
              const columnOrders = filteredOrders.filter((o) => o.status === status);
              return (
                <KanbanColumn
                  key={status}
                  id={status}
                  title={`${status}`}
                  orders={columnOrders}
                  onGenerateInvoice={setInvoiceOrder}
                />
              );
            })}
          </div>
        </DndContext>
      )}

      {/* Dialog: Invoice Modal */}
      <Dialog
        isOpen={!!invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
        title="Order invoice"
        description="Print and verify client billing details."
        size="lg"
      >
        {invoiceOrder && (
          <div className="space-y-6 mt-4">
            {/* Action Bar (hidden in Print style) */}
            <div className="no-print flex justify-end gap-3 pt-2">
              <Button variant="outline" className="gap-1.5" onClick={handlePrintInvoice}>
                <Printer className="h-4 w-4" />
                Print or PDF
              </Button>
            </div>

            {/* Printable Area */}
            <div className="print-layout p-6 border border-slate-200 rounded-2xl dark:border-slate-800 bg-white text-slate-900 select-none text-left leading-normal text-xs space-y-6">
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 bg-indigo-600 text-white rounded-lg flex items-center justify-center">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <span className="font-heading font-extrabold text-sm text-slate-900">PulseCRM</span>
                  </div>
                  <p className="text-[10px] text-slate-400">120 Stripe Way, San Francisco, CA</p>
                </div>
                <div className="text-right space-y-1">
                  <h3 className="font-bold text-sm text-slate-805">INVOICE</h3>
                  <p className="font-bold text-indigo-650">{invoiceOrder.id}</p>
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Billed To / Dates info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 text-left">
                  <h5 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Billed To</h5>
                  <p className="font-bold text-slate-800">{invoiceOrder.customerName}</p>
                  <p className="text-slate-400">{invoiceOrder.customerEmail}</p>
                </div>
                <div className="space-y-1 text-right">
                  <h5 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Date Issued</h5>
                  <p className="font-bold text-slate-800">{invoiceOrder.date}</p>
                  <h5 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider pt-2">Payment Status</h5>
                  <p className="font-bold text-emerald-600 uppercase">{invoiceOrder.status}</p>
                </div>
              </div>

              {/* Items details table */}
              <table className="w-full text-left border-collapse mt-4">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold text-[10px] uppercase">
                    <th className="py-2">Description</th>
                    <th className="py-2 text-right">Qty</th>
                    <th className="py-2 text-right">Rate</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="text-slate-800">
                    <td className="py-3">
                      <p className="font-bold">Subscription Access Fee</p>
                      <span className="text-[10px] text-slate-400">PulseCRM Enterprise seat license renewal</span>
                    </td>
                    <td className="py-3 text-right">1</td>
                    <td className="py-3 text-right">${invoiceOrder.amount.toLocaleString()}</td>
                    <td className="py-3 text-right font-bold">${invoiceOrder.amount.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>

              <div className="h-px bg-slate-100" />

              {/* Total calculations */}
              <div className="flex justify-end pt-2">
                <div className="w-48 space-y-2 text-right">
                  <div className="flex justify-between font-semibold text-slate-400">
                    <span>Subtotal:</span>
                    <span>${invoiceOrder.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-slate-400">
                    <span>VAT (0%):</span>
                    <span>$0</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 border-t border-slate-100 pt-2 text-sm">
                    <span>Total Due:</span>
                    <span>${invoiceOrder.amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Footer notes */}
              <div className="text-[10px] text-slate-400 pt-6 text-center">
                Thank you for your business. For billing queries, email billing@pulse.com.
              </div>
            </div>
          </div>
        )}
      </Dialog>

      {/* Dialog: Delete Confirm */}
      <Dialog
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm deletion"
        description="Are you sure you want to delete this order? You will have 5 seconds to undo this operation."
        size="sm"
      >
        <div className="flex gap-3 justify-end mt-4">
          <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
          <Button variant="destructive" onClick={() => deleteConfirmId && handleDeleteOrder(deleteConfirmId)}>
            Delete Order
          </Button>
        </div>
      </Dialog>
    </div>
  );
};
