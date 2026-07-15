import React, { useState } from 'react';
import { useStore } from '../store';
import { Award, CheckSquare, Plus, Trash2, Calendar, User, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Dialog } from '../components/ui/Dialog';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { toast } from 'sonner';

export const Team: React.FC = () => {
  const teamReps = useStore((state) => state.teamReps);
  const teamTasks = useStore((state) => state.teamTasks);
  const addTask = useStore((state) => state.addTask);
  const toggleTask = useStore((state) => state.toggleTask);
  const deleteTask = useStore((state) => state.deleteTask);

  // States
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    assignedTo: 'Liam Carter',
    dueDate: '',
    priority: 'Medium' as 'Low' | 'Medium' | 'High'
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.dueDate || !form.assignedTo) {
      toast.error('All fields are required');
      return;
    }

    addTask({
      title: form.title,
      assignedTo: form.assignedTo,
      dueDate: form.dueDate,
      status: 'Todo',
      priority: form.priority
    });

    toast.success('Task registered successfully');
    setTaskModalOpen(false);
    setForm({
      title: '',
      assignedTo: 'Liam Carter',
      dueDate: '',
      priority: 'Medium'
    });
  };

  const getPriorityBadge = (p: 'Low' | 'Medium' | 'High') => {
    switch (p) {
      case 'High': return 'danger';
      case 'Medium': return 'warning';
      case 'Low': return 'primary';
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left select-none bg-slate-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800">Team workspace</h2>
          <p className="text-sm text-slate-400 mt-0.5 font-sans">Track representative quotas, coordinate tasks, and review performance scales.</p>
        </div>

        <Button
          className="gap-1.5 h-10 px-4 shadow-lg shadow-indigo-500/10 shrink-0"
          onClick={() => setTaskModalOpen(true)}
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>New Task</span>
        </Button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Sales Leaderboard */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-indigo-500" />
            <h3 className="font-heading font-bold text-base text-slate-800">Performance Leaderboard</h3>
          </div>

          <div className="flex flex-col gap-4">
            {teamReps.map((rep, idx) => {
              const quotaPercent = Math.round((rep.revenue / rep.quota) * 100);
              return (
                <Card key={rep.name} className="overflow-hidden relative">
                  {idx === 0 && (
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-indigo-500 to-violet-500" />
                  )}
                  <CardContent className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    {/* Rep Details */}
                    <div className="flex items-center gap-3.5">
                      <div className="relative">
                        <img 
                          src={rep.avatar} 
                          alt={rep.name} 
                          className="h-12 w-12 rounded-xl border border-slate-200 shrink-0" 
                        />
                        <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center border-2 border-white">
                          {idx + 1}
                        </span>
                      </div>
                      <div className="text-left">
                        <h4 className="font-bold text-sm text-slate-800">{rep.name}</h4>
                        <p className="text-[10px] text-slate-400 font-semibold">{rep.role}</p>
                      </div>
                    </div>

                    {/* Stats & Progress */}
                    <div className="flex-1 max-w-sm w-full space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400 font-semibold">Quota progress</span>
                        <span className="font-heading font-extrabold text-slate-700">
                          ${rep.revenue.toLocaleString()} / ${rep.quota.toLocaleString()} ({quotaPercent}%)
                        </span>
                      </div>
                      
                      {/* Quota Progress Bar */}
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                          style={{ width: `${Math.min(quotaPercent, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* KPI Badge */}
                    <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 border border-slate-100 px-3.5 py-1.5 rounded-xl">
                      <TrendingUp className="h-4 w-4 text-emerald-500 shrink-0" />
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-400 block leading-tight">Deals Closed</span>
                        <span className="font-heading font-extrabold text-slate-850 text-xs">{rep.dealsClosed}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Right: Coordination Tasks */}
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-emerald-500" />
            <h3 className="font-heading font-bold text-base text-slate-800">Tasks coordination</h3>
          </div>

          <Card className="h-[460px] flex flex-col overflow-hidden">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold">Team Checklist</CardTitle>
              <CardDescription className="text-xs">Assignments list for Q3 target pipeline checks.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pt-4 space-y-3.5">
              {teamTasks.length === 0 ? (
                <div className="py-12 text-center text-slate-400 font-sans">
                  No pending team tasks loaded.
                </div>
              ) : (
                teamTasks.map((tsk) => (
                  <div 
                    key={tsk.id} 
                    className={`flex items-start justify-between p-3.5 border border-slate-200 rounded-xl transition-all ${
                      tsk.status === 'Completed' ? 'bg-slate-50/50 opacity-70' : 'bg-white shadow-xs'
                    }`}
                  >
                    <div className="flex items-start gap-3 text-left">
                      <input 
                        type="checkbox"
                        checked={tsk.status === 'Completed'}
                        onChange={() => toggleTask(tsk.id)}
                        className="rounded border-slate-300 text-primary accent-primary h-4.5 w-4.5 mt-0.5 cursor-pointer"
                      />
                      <div>
                        <p className={`text-xs font-bold text-slate-800 leading-snug ${
                          tsk.status === 'Completed' ? 'line-through text-slate-400' : ''
                        }`}>
                          {tsk.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400 font-semibold select-none">
                          <User className="h-3 w-3 shrink-0" />
                          <span>{tsk.assignedTo}</span>
                          <span>&bull;</span>
                          <Calendar className="h-3 w-3 shrink-0" />
                          <span>Due: {tsk.dueDate}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2 shrink-0 pl-3">
                      <Badge variant={getPriorityBadge(tsk.priority)} className="text-[8px] font-bold py-0.5 px-1.5 rounded">
                        {tsk.priority}
                      </Badge>
                      <button 
                        onClick={() => deleteTask(tsk.id)}
                        className="text-slate-400 hover:text-rose-500 cursor-pointer p-0.5"
                        title="Delete task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

      </div>

      {/* Task Creation Dialog */}
      <Dialog
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Add Team Task"
        description="Register and assign a new coordination task to your reps."
        size="sm"
      >
        <form onSubmit={handleCreateTask} className="space-y-4 mt-4 text-left">
          <Input 
            value={form.title}
            onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
            label="Task Description"
            placeholder="E.g. Follow up on Stripe API keys sync error"
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 text-xs text-left">
              <label className="font-semibold text-slate-500">Assign Rep</label>
              <select
                value={form.assignedTo}
                onChange={(e) => setForm(prev => ({ ...prev, assignedTo: e.target.value }))}
                className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800 cursor-pointer text-xs"
              >
                {teamReps.map(rep => (
                  <option key={rep.name} value={rep.name}>{rep.name}</option>
                ))}
              </select>
            </div>

            <Input 
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm(prev => ({ ...prev, dueDate: e.target.value }))}
              label="Due Date"
            />
          </div>

          <div className="flex flex-col gap-1.5 text-xs text-left">
            <label className="font-semibold text-slate-500">Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm(prev => ({ ...prev, priority: e.target.value as any }))}
              className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800 cursor-pointer text-xs"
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
              onClick={() => setTaskModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Create Task
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default Team;
