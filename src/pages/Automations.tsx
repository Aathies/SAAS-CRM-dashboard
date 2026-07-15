import React from 'react';
import { useStore } from '../store';
import { ArrowRight, Clock, CheckCircle2, AlertTriangle, Cpu, Terminal } from 'lucide-react';
import { Switch } from '../components/ui/Switch';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { toast } from 'sonner';

export const Automations: React.FC = () => {
  const workflows = useStore((state) => state.workflows);
  const automationLogs = useStore((state) => state.automationLogs);
  const toggleWorkflow = useStore((state) => state.toggleWorkflow);

  const handleToggle = (id: string, name: string, active: boolean) => {
    toggleWorkflow(id);
    toast.success(
      active ? `Workflow "${name}" deactivated` : `Workflow "${name}" activated`,
      { description: active ? 'Automated executions paused.' : 'Running trigger listener active.' }
    );
  };

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left select-none bg-slate-50">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">Workflow automation</h2>
        <p className="text-sm text-slate-400 mt-0.5 font-sans">Build trigger-action rules, trigger automated communications, and manage dunning logs.</p>
      </div>

      {/* Grid Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Workflow Builder canvas */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between pb-1">
            <h3 className="font-heading font-bold text-base text-slate-800 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" /> Active Rules Builder
            </h3>
            <span className="text-xs text-slate-400 font-semibold">{workflows.filter(w => w.isActive).length} active triggers</span>
          </div>

          <div className="flex flex-col gap-4">
            {workflows.map((wf) => (
              <Card 
                key={wf.id} 
                className={`overflow-hidden border transition-all ${
                  wf.isActive 
                    ? 'border-indigo-105 bg-indigo-50/5' 
                    : 'border-slate-200 opacity-75'
                }`}
              >
                <CardContent className="p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  {/* Flowchart Node display */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={wf.isActive ? 'primary' : 'neutral'} className="text-[9px] font-bold px-1.5 py-0">
                        {wf.id}
                      </Badge>
                      <h4 className="font-bold text-sm text-slate-800">{wf.name}</h4>
                    </div>

                    {/* Trigger -> Action Nodes */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {/* Trigger block */}
                      <div className="px-3 py-1.5 bg-slate-100 rounded-lg border border-slate-200 text-slate-700">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider text-[8px] leading-tight">When Trigger occurs</span>
                        {wf.trigger}
                      </div>

                      <ArrowRight className="h-4 w-4 text-slate-350 shrink-0" />

                      {/* Action block */}
                      <div className="px-3 py-1.5 bg-indigo-50/50 rounded-lg border border-indigo-100/50 text-primary">
                        <span className="text-[9px] font-bold text-indigo-400 block uppercase tracking-wider text-[8px] leading-tight">Then execute Action</span>
                        {wf.action}
                      </div>
                    </div>
                  </div>

                  {/* Switch toggle control */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0 sm:pl-4 sm:border-l border-slate-100">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={wf.isActive}
                        onChange={() => handleToggle(wf.id, wf.name, wf.isActive)}
                      />
                    </div>
                    {wf.lastRun && (
                      <span className="text-[9px] text-slate-400 font-semibold flex items-center gap-1 font-sans">
                        <Clock className="h-3 w-3" /> Last run: {new Date(wf.lastRun).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Right: Automation Logs */}
        <div className="space-y-6">
          <h3 className="font-heading font-bold text-base text-slate-800 flex items-center gap-2">
            <Terminal className="h-5 w-5 text-emerald-500" /> Automation Console Logs
          </h3>

          <Card className="h-[520px] flex flex-col">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                Live Console Monitor
              </CardTitle>
              <CardDescription className="text-xs">Real-time status of webhook scripts execution.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pt-4 space-y-4">
              {automationLogs.map((log) => (
                <div 
                  key={log.id} 
                  className="p-3 border border-slate-100 bg-slate-50/50 rounded-xl space-y-1.5 text-xs text-left"
                >
                  <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400">
                    <span className="font-bold uppercase tracking-wider">{log.workflowName}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  </div>
                  <p className="text-slate-650 leading-relaxed font-mono text-[11px]">
                    {log.details}
                  </p>
                  <div className="flex items-center gap-1 pt-1.5 border-t border-slate-100 justify-end">
                    {log.status === 'Success' ? (
                      <span className="text-emerald-500 flex items-center gap-1 font-bold text-[9px]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> SUCCESS
                      </span>
                    ) : (
                      <span className="text-rose-500 flex items-center gap-1 font-bold text-[9px]">
                        <AlertTriangle className="h-3.5 w-3.5" /> FAILED
                      </span>
                    )}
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

export default Automations;
