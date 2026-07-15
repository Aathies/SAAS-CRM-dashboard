import React, { useState } from 'react';
import { useStore } from '../store';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { Search, Plus, Calendar, Briefcase, User, Sparkles, Trash2, ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import type { Deal } from '../types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';

// ==========================================
// DRAGGABLE DEAL CARD
// ==========================================
interface DealCardProps {
  deal: Deal;
  onDelete: (id: string) => void;
}

const DealCard: React.FC<DealCardProps> = ({ deal, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: deal.id
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 100 : 1
      }
    : undefined;

  const getPriorityBadge = (p: Deal['priority']) => {
    switch (p) {
      case 'High': return 'danger';
      case 'Medium': return 'warning';
      case 'Low': return 'primary';
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="bg-white border border-slate-200 p-4 rounded-2xl shadow-xs hover:shadow-md cursor-grab active:cursor-grabbing transition-all select-none text-left space-y-3 relative group"
    >
      <div className="flex justify-between items-start">
        <Badge variant={getPriorityBadge(deal.priority)} className="text-[9px] font-bold py-0 px-1.5 rounded">
          {deal.priority}
        </Badge>
        <span className="text-[10px] font-bold text-slate-405">{deal.id}</span>
      </div>
      <div>
        <h4 className="font-bold text-slate-800 text-xs truncate">{deal.customerName}</h4>
        <p className="text-[10px] text-slate-400 truncate mt-0.5">{deal.company}</p>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <span className="font-heading font-extrabold text-xs text-primary">${deal.value.toLocaleString()}</span>
        <div className="flex items-center gap-1 text-[10px] text-slate-400">
          <Calendar className="h-3 w-3 shrink-0" />
          <span>{deal.expectedClose.split('-')[1]}/{deal.expectedClose.split('-')[2]}</span>
        </div>
      </div>
      <div className="flex items-center justify-between pt-1">
        <span className="text-[9px] text-slate-400 font-semibold flex items-center gap-1">
          <Briefcase className="h-3 w-3" /> {deal.rep}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(deal.id);
          }}
          className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

// ==========================================
// DROPPABLE STAGE COLUMN
// ==========================================
interface StageColumnProps {
  id: Deal['stage'];
  title: string;
  deals: Deal[];
  onDeleteDeal: (id: string) => void;
}

const StageColumn: React.FC<StageColumnProps> = ({ id, title, deals, onDeleteDeal }) => {
  const { setNodeRef, isOver } = useDroppable({
    id
  });

  const getStageHeaderColor = (stage: Deal['stage']) => {
    switch (stage) {
      case 'Lead': return 'border-slate-300 bg-slate-500/10';
      case 'Qualified': return 'border-sky-400 bg-sky-500/10';
      case 'Proposal': return 'border-indigo-400 bg-indigo-500/10';
      case 'Negotiation': return 'border-amber-400 bg-amber-500/10';
      case 'Closed Won': return 'border-emerald-400 bg-emerald-500/10';
      case 'Closed Lost': return 'border-rose-400 bg-rose-500/10';
    }
  };

  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col gap-3.5 p-4 rounded-2xl border min-h-[550px] w-full transition-colors duration-150 ${
        isOver ? 'bg-indigo-50/20 border-indigo-200' : 'bg-slate-50/50 border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between pb-1 select-none">
        <span className="font-heading font-bold text-xs tracking-tight text-slate-800 flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full border ${getStageHeaderColor(id)}`} />
          {title}
        </span>
        <Badge variant="neutral" className="px-2 py-0.5 rounded-md font-bold text-[10px]">
          {deals.length}
        </Badge>
      </div>

      <div className="p-3 bg-white rounded-xl border border-slate-200 flex justify-between items-center text-xs">
        <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Total Value</span>
        <span className="font-heading font-extrabold text-slate-700">${totalValue.toLocaleString()}</span>
      </div>

      <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[500px] pr-1">
        {deals.length === 0 ? (
          <div className="py-8 text-center text-[10px] text-slate-400 border-2 border-dashed border-slate-200 rounded-xl select-none font-sans">
            Drop deals here
          </div>
        ) : (
          deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} onDelete={onDeleteDeal} />
          ))
        )}
      </div>
    </div>
  );
};

// ==========================================
// SALES PIPELINE COMPONENT
// ==========================================
export const Pipeline: React.FC = () => {
  const deals = useStore((state) => state.deals);
  const addDeal = useStore((state) => state.addDeal);
  const deleteDeal = useStore((state) => state.deleteDeal);
  const updateDealStage = useStore((state) => state.updateDealStage);

  // States
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Modal Form
  const [form, setForm] = useState({
    customerName: '',
    company: '',
    value: 0,
    stage: 'Lead' as Deal['stage'],
    expectedClose: '',
    rep: '',
    priority: 'Medium' as Deal['priority']
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const dealId = active.id as string;
    const targetStage = over.id as Deal['stage'];

    const deal = deals.find((d) => d.id === dealId);
    if (deal && deal.stage !== targetStage) {
      updateDealStage(dealId, targetStage);
      toast.success(`Deal stage updated`, {
        description: `Deal shifted to ${targetStage}`
      });
    }
  };

  const filteredDeals = deals.filter((d) => {
    const matchesSearch =
      d.customerName.toLowerCase().includes(search.toLowerCase()) ||
      d.company.toLowerCase().includes(search.toLowerCase());
    const matchesPriority = priorityFilter === 'All' || d.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const totalPipelineValue = filteredDeals
    .filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
    .reduce((sum, d) => sum + d.value, 0);

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName || !form.company || !form.value || !form.expectedClose || !form.rep) {
      toast.error('All fields are required');
      return;
    }

    addDeal({
      customerName: form.customerName,
      company: form.company,
      value: Number(form.value),
      stage: form.stage,
      expectedClose: form.expectedClose,
      rep: form.rep,
      priority: form.priority
    });

    toast.success('Deal registered in sales pipeline');
    setAddModalOpen(false);
    setForm({
      customerName: '',
      company: '',
      value: 0,
      stage: 'Lead',
      expectedClose: '',
      rep: '',
      priority: 'Medium'
    });
  };

  const stages: Deal['stage'][] = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left relative select-none bg-slate-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">Sales pipeline</h2>
          <p className="text-sm text-slate-400 mt-0.5 font-sans">Track opportunities, close ratios, and aggregate contract volumes.</p>
        </div>

        <Button
          className="gap-1.5 h-10 px-4 shadow-lg shadow-indigo-500/10 shrink-0"
          onClick={() => setAddModalOpen(true)}
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>New Opportunity</span>
        </Button>
      </div>

      {/* KPI Sum Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="bg-indigo-50 text-primary h-11 w-11 rounded-xl flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-heading font-extrabold text-slate-800">
              ${totalPipelineValue.toLocaleString()}
            </p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Active Pipeline Value</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="bg-emerald-50 text-emerald-600 h-11 w-11 rounded-xl flex items-center justify-center shrink-0">
            <ArrowUpRight className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-heading font-extrabold text-slate-800">
              {filteredDeals.filter(d => d.stage === 'Closed Won').length}
            </p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Deals Closed Won</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="bg-amber-50 text-amber-600 h-11 w-11 rounded-xl flex items-center justify-center shrink-0">
            <User className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-heading font-extrabold text-slate-800">
              {filteredDeals.filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost').length}
            </p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">Total Open Deals</p>
          </div>
        </div>
      </div>

      {/* Control bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-grow max-w-sm w-full">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search deals, company..."
            className="w-full h-10 pl-10 pr-4 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-700">
          <span className="font-semibold text-slate-400">Priority:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-9 px-2.5 text-xs bg-white border border-slate-200 rounded-lg outline-none cursor-pointer text-slate-700"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Kanban Canvas */}
      <DndContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 items-start overflow-x-auto pb-4">
          {stages.map((stage) => {
            const stageDeals = filteredDeals.filter((d) => d.stage === stage);
            return (
              <StageColumn
                key={stage}
                id={stage}
                title={stage}
                deals={stageDeals}
                onDeleteDeal={deleteDeal}
              />
            );
          })}
        </div>
      </DndContext>

      {/* Add Deal Dialog */}
      <Dialog
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Sales Opportunity"
        description="Register a new contract deal in the sales funnel pipeline."
        size="md"
      >
        <form onSubmit={handleCreateDeal} className="space-y-4 mt-4 text-left">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              value={form.customerName}
              onChange={(e) => setForm(prev => ({ ...prev, customerName: e.target.value }))}
              label="Contact Full Name"
              placeholder="E.g. Clark Kent"
            />
            <Input
              value={form.company}
              onChange={(e) => setForm(prev => ({ ...prev, company: e.target.value }))}
              label="Company Name"
              placeholder="E.g. Daily Planet"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="number"
              value={form.value || ''}
              onChange={(e) => setForm(prev => ({ ...prev, value: Number(e.target.value) }))}
              label="Deal Value ($)"
              placeholder="E.g. 50000"
            />
            <div className="flex flex-col gap-1.5 text-xs text-left">
              <label className="font-semibold text-slate-500">Funnel Stage</label>
              <select
                value={form.stage}
                onChange={(e) => setForm(prev => ({ ...prev, stage: e.target.value as Deal['stage'] }))}
                className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800 cursor-pointer"
              >
                <option value="Lead">Lead</option>
                <option value="Qualified">Qualified</option>
                <option value="Proposal">Proposal</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Closed Won">Closed Won</option>
                <option value="Closed Lost">Closed Lost</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              type="date"
              value={form.expectedClose}
              onChange={(e) => setForm(prev => ({ ...prev, expectedClose: e.target.value }))}
              label="Expected Close Date"
            />
            <Input
              value={form.rep}
              onChange={(e) => setForm(prev => ({ ...prev, rep: e.target.value }))}
              label="Assigned Rep"
              placeholder="E.g. Liam Carter"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs text-left">
            <label className="font-semibold text-slate-500">Deal Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm(prev => ({ ...prev, priority: e.target.value as Deal['priority'] }))}
              className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800 cursor-pointer"
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Register Deal
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default Pipeline;
