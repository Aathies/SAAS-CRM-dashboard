import React, { useState } from 'react';
import { useStore } from '../store';
import { MessageSquare, Mail, PhoneCall, Calendar, ClipboardList, Send } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { toast } from 'sonner';

export const Communication: React.FC = () => {
  const messages = useStore((state) => state.messages);
  const addMessage = useStore((state) => state.addMessage);

  // States
  const [activeTab, setActiveTab] = useState<'all' | 'email' | 'chat' | 'sms' | 'meeting' | 'comment'>('all');
  const [composerForm, setComposerForm] = useState({
    customerName: '',
    channel: 'email' as 'email' | 'chat' | 'sms' | 'meeting' | 'comment',
    subject: '',
    body: ''
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerForm.customerName || !composerForm.body) {
      toast.error('Customer Name and Body are required fields');
      return;
    }

    addMessage({
      customerName: composerForm.customerName,
      channel: composerForm.channel,
      sender: 'User',
      subject: composerForm.channel === 'email' ? (composerForm.subject || 'Follow up') : undefined,
      body: composerForm.body
    });

    toast.success('Communication logged', {
      description: `Dispatched via ${composerForm.channel}`
    });

    setComposerForm({
      customerName: '',
      channel: 'email',
      subject: '',
      body: ''
    });
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'chat': return <MessageSquare className="h-4 w-4" />;
      case 'sms': return <PhoneCall className="h-4 w-4" />;
      case 'meeting': return <Calendar className="h-4 w-4" />;
      case 'comment': return <ClipboardList className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case 'email': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'chat': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'sms': return 'bg-sky-50 text-sky-600 border-sky-100';
      case 'meeting': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'comment': return 'bg-slate-100 text-slate-605 border-slate-200';
      default: return 'bg-slate-100 text-slate-500';
    }
  };

  const filteredMessages = messages.filter(
    (msg) => activeTab === 'all' || msg.channel === activeTab
  );

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left select-none bg-slate-50">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800">Communication center</h2>
        <p className="text-sm text-slate-400 mt-0.5 font-sans">Unified thread feed for customer email, live chats, SMS warnings, and meetings transcripts.</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Feed timeline */}
        <div className="lg:col-span-2 space-y-4 flex flex-col h-[650px]">
          
          {/* Channel Filters */}
          <div className="flex border-b border-slate-200 overflow-x-auto scrollbar-none gap-6 shrink-0">
            {[
              { id: 'all', label: 'All Channels' },
              { id: 'email', label: 'Emails' },
              { id: 'chat', label: 'Live Chats' },
              { id: 'sms', label: 'SMS Texts' },
              { id: 'meeting', label: 'Meeting Summaries' },
              { id: 'comment', label: 'Internal Notes' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-1 border-b-2 font-semibold text-sm cursor-pointer whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-650 text-indigo-650 font-bold'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Timeline scroll container */}
          <div className="flex-grow overflow-y-auto pr-1 space-y-4 py-2">
            {filteredMessages.length === 0 ? (
              <div className="py-20 text-center text-slate-400 font-sans">
                No communications logged on this channel.
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <div 
                  key={msg.id} 
                  className="flex gap-4 p-4 bg-white border border-slate-200 rounded-2xl shadow-xs text-xs relative group hover:shadow-md transition-all"
                >
                  {/* Channel icon Indicator */}
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border ${getChannelColor(msg.channel)}`}>
                    {getChannelIcon(msg.channel)}
                  </div>
                  
                  {/* Body Content */}
                  <div className="flex-1 space-y-1.5 text-left">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-slate-800">{msg.customerName}</span>
                        {msg.subject && (
                          <span className="text-slate-400 font-semibold block text-[10px] mt-0.5 font-sans">
                            Sub: {msg.subject}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold shrink-0 font-sans">
                        {new Date(msg.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}{' '}
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <p className="text-slate-600 leading-relaxed max-w-2xl whitespace-pre-line font-sans">
                      {msg.body}
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                        msg.sender === 'User' 
                          ? 'bg-indigo-50 text-indigo-700' 
                          : msg.sender === 'Client'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {msg.sender === 'User' ? 'Sent by Rep' : msg.sender === 'Client' ? 'Received from Client' : 'System Event'}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column: Composer form */}
        <div>
          <Card className="sticky top-24">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Send className="h-4.5 w-4.5 text-primary" /> Log customer communication
              </CardTitle>
              <CardDescription className="text-xs">Quick log or send message directly to contact timeline.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 text-left">
              <form onSubmit={handleSendMessage} className="space-y-4">
                
                {/* Channel select */}
                <div className="flex flex-col gap-1.5 text-xs text-left">
                  <label className="font-semibold text-slate-500">Communication Channel</label>
                  <select
                    value={composerForm.channel}
                    onChange={(e) => setFormValue('channel', e.target.value)}
                    className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-800 cursor-pointer"
                  >
                    <option value="email">Email Message</option>
                    <option value="chat">Live Chat reply</option>
                    <option value="sms">SMS alert</option>
                    <option value="meeting">Meeting Transcript note</option>
                    <option value="comment">Internal Comment</option>
                  </select>
                </div>

                {/* Customer name */}
                <Input
                  value={composerForm.customerName}
                  onChange={(e) => setFormValue('customerName', e.target.value)}
                  label="Customer / Contact Name"
                  placeholder="E.g. Olivia Vance"
                />

                {/* Subject */}
                {composerForm.channel === 'email' && (
                  <Input
                    value={composerForm.subject}
                    onChange={(e) => setFormValue('subject', e.target.value)}
                    label="Email Subject Line"
                    placeholder="E.g. Schedule call checkin"
                  />
                )}

                {/* Message body */}
                <div className="flex flex-col gap-1.5 text-xs text-left">
                  <label className="font-semibold text-slate-500">Message Content / Log body</label>
                  <textarea
                    rows={6}
                    value={composerForm.body}
                    onChange={(e) => setFormValue('body', e.target.value)}
                    placeholder="Type details of client message..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-slate-850 placeholder:text-slate-400 font-sans"
                  />
                </div>

                {/* Submit button */}
                <Button type="submit" className="w-full gap-2 justify-center">
                  <Send className="h-4 w-4" />
                  <span>Log Communication</span>
                </Button>

              </form>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );

  // Form helper
  function setFormValue(key: keyof typeof composerForm, val: any) {
    setComposerForm(prev => ({ ...prev, [key]: val }));
  }
};

export default Communication;
