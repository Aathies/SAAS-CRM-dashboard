import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  Customer, 
  Order, 
  Activity, 
  KPI, 
  OrderStatus, 
  Deal, 
  Workflow, 
  AutomationLog, 
  TeamRep, 
  TeamTask, 
  BillingInvoice, 
  Message 
} from '../types';
import { 
  initialCustomers, 
  initialOrders, 
  initialActivities, 
  initialKPI,
  initialDeals,
  initialWorkflows,
  initialAutomationLogs,
  initialTeamReps,
  initialTeamTasks,
  initialBillingInvoices,
  initialMessages
} from '../data/mockData';

interface User {
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
}

interface ActiveSession {
  id: string;
  device: string;
  ip: string;
  lastActive: string;
}

interface AppSettings {
  accentColor: string;
  emailNotifications: {
    marketing: boolean;
    security: boolean;
    updates: boolean;
  };
  pushNotifications: {
    marketing: boolean;
    security: boolean;
    updates: boolean;
  };
}

interface AppState {
  // Auth Slice
  user: User | null;
  isAuthenticated: boolean;
  activeSessions: ActiveSession[];
  login: (email: string, name?: string) => void;
  logout: () => void;
  updateProfile: (profile: Partial<User>) => void;
  revokeSession: (sessionId: string) => void;

  // Customers Slice
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'orderIds' | 'notes' | 'lastContact'>) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  bulkDeleteCustomers: (ids: string[]) => void;
  bulkTagCustomers: (ids: string[], tags: string[]) => void;
  addNoteToCustomer: (customerId: string, noteContent: string) => void;
  importCustomers: (imported: Customer[]) => void;

  // Orders Slice
  orders: Order[];
  lastDeletedOrder: Order | null;
  lastDeletedOrderIndex: number;
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;
  undoDeleteOrder: () => void;

  // Activity Feed Slice
  activities: Activity[];
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;

  // KPIs
  kpi: KPI;
  updateKPIs: () => void;

  // Settings & Accent Slice
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;

  // Deals (Sales Pipeline) Slice
  deals: Deal[];
  addDeal: (deal: Omit<Deal, 'id'>) => void;
  updateDealStage: (id: string, stage: Deal['stage']) => void;
  deleteDeal: (id: string) => void;

  // Automations Slice
  workflows: Workflow[];
  automationLogs: AutomationLog[];
  toggleWorkflow: (id: string) => void;
  addAutomationLog: (log: Omit<AutomationLog, 'id' | 'timestamp'>) => void;

  // Team Slice
  teamReps: TeamRep[];
  teamTasks: TeamTask[];
  addTask: (task: Omit<TeamTask, 'id'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  // Billing Integration Slice
  billingInvoices: BillingInvoice[];
  addBillingInvoice: (invoice: Omit<BillingInvoice, 'id'>) => void;

  // Communications Slice
  messages: Message[];
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth Slice
      user: null,
      isAuthenticated: false,
      activeSessions: [],
      login: (email, name) => {
        const defaultName = name || email.split('@')[0];
        const formattedName = defaultName.charAt(0).toUpperCase() + defaultName.slice(1);
        set({
          isAuthenticated: true,
          user: {
            name: formattedName,
            email,
            avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${formattedName}`
          },
          activeSessions: [
            { id: 'sess-1', device: 'Chrome on Windows (Current)', ip: '192.168.1.1', lastActive: 'Active Now' }
          ]
        });
      },
      logout: () => {
        set({ isAuthenticated: false, user: null, activeSessions: [] });
      },
      updateProfile: (profile) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...profile } : null
        }));
      },
      revokeSession: (sessionId) => {
        set((state) => ({
          activeSessions: state.activeSessions.filter(s => s.id !== sessionId)
        }));
      },

      // Customers Slice
      customers: initialCustomers,
      addCustomer: (cust) => {
        const newCustomer: Customer = {
          ...cust,
          id: `CUST-${String(get().customers.length + 1).padStart(3, '0')}`,
          lastContact: new Date().toISOString().split('T')[0],
          orderIds: [],
          notes: [],
          mrr: cust.mrr || (cust.plan === 'Enterprise' ? 4000 : cust.plan === 'Growth' ? 2000 : cust.plan === 'Starter' ? 500 : 0),
          arr: (cust.mrr || (cust.plan === 'Enterprise' ? 4000 : cust.plan === 'Growth' ? 2000 : cust.plan === 'Starter' ? 500 : 0)) * 12,
          healthScore: cust.healthScore || 80,
          renewalDate: cust.renewalDate || new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          totalOrders: 0,
          subscriptionStatus: cust.subscriptionStatus || (cust.plan === 'Free' ? 'Trial' : 'Active')
        };
        set((state) => ({ customers: [newCustomer, ...state.customers] }));
        get().addActivity({
          type: 'customer',
          title: 'Customer Added',
          description: `${newCustomer.name} from ${newCustomer.company} was added to the database.`
        });
        get().updateKPIs();
      },
      updateCustomer: (id, updates) => {
        set((state) => ({
          customers: state.customers.map((c) => (c.id === id ? { ...c, ...updates } : c))
        }));
        get().updateKPIs();
      },
      deleteCustomer: (id) => {
        const customer = get().customers.find(c => c.id === id);
        if (!customer) return;
        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id)
        }));
        get().addActivity({
          type: 'customer',
          title: 'Customer Deleted',
          description: `${customer.name} from ${customer.company} was removed.`
        });
        get().updateKPIs();
      },
      bulkDeleteCustomers: (ids) => {
        set((state) => ({
          customers: state.customers.filter((c) => !ids.includes(c.id))
        }));
        get().addActivity({
          type: 'customer',
          title: 'Bulk Customers Deleted',
          description: `Removed ${ids.length} customers from the database.`
        });
        get().updateKPIs();
      },
      bulkTagCustomers: (ids, tags) => {
        set((state) => ({
          customers: state.customers.map((c) => {
            if (ids.includes(c.id)) {
              const mergedTags = Array.from(new Set([...c.tags, ...tags]));
              return { ...c, tags: mergedTags };
            }
            return c;
          })
        }));
      },
      addNoteToCustomer: (customerId, noteContent) => {
        const newNote = {
          id: `note-${Date.now()}`,
          content: noteContent,
          date: new Date().toISOString().split('T')[0]
        };
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId ? { ...c, notes: [newNote, ...c.notes], lastContact: newNote.date } : c
          )
        }));
      },
      importCustomers: (imported) => {
        set((state) => {
          const existingEmails = new Set(state.customers.map((c) => c.email));
          const filteredImport = imported.filter((c) => !existingEmails.has(c.email));
          
          const newCustomersList = [...state.customers];
          let index = state.customers.length + 1;
          
          filteredImport.forEach((c) => {
            newCustomersList.push({
              ...c,
              id: c.id || `CUST-${String(index++).padStart(3, '0')}`,
              notes: c.notes || [],
              orderIds: c.orderIds || [],
              tags: c.tags || ['Imported'],
              mrr: c.mrr || (c.plan === 'Enterprise' ? 4000 : c.plan === 'Growth' ? 2000 : c.plan === 'Starter' ? 500 : 0),
              arr: (c.mrr || (c.plan === 'Enterprise' ? 4000 : c.plan === 'Growth' ? 2000 : c.plan === 'Starter' ? 500 : 0)) * 12,
              healthScore: c.healthScore || 75,
              subscriptionStatus: c.subscriptionStatus || (c.plan === 'Free' ? 'Trial' : 'Active')
            });
          });
          
          return { customers: newCustomersList };
        });
        get().updateKPIs();
      },

      // Orders Slice
      orders: initialOrders,
      lastDeletedOrder: null,
      lastDeletedOrderIndex: -1,
      addOrder: (order) => {
        set((state) => ({
          orders: [order, ...state.orders]
        }));
        get().addActivity({
          type: 'order',
          title: 'Order Placed',
          description: `Order ${order.id} for $${order.amount.toLocaleString()} was successfully placed.`
        });
        get().updateKPIs();
      },
      updateOrderStatus: (id, status) => {
        const timestamp = new Date().toISOString();
        set((state) => {
          const updatedOrders = state.orders.map((o) => {
            if (o.id === id) {
              const historyItem = { status, timestamp };
              const currentHistory = o.history || [];
              const isDuplicate = currentHistory[currentHistory.length - 1]?.status === status;
              return {
                ...o,
                status,
                history: isDuplicate ? currentHistory : [...currentHistory, historyItem]
              };
            }
            return o;
          });
          return { orders: updatedOrders };
        });

        const order = get().orders.find((o) => o.id === id);
        if (order) {
          get().addActivity({
            type: 'order',
            title: `Order status: ${status}`,
            description: `Order ${id} for ${order.customerName} updated to ${status}.`
          });
        }
        get().updateKPIs();
      },
      deleteOrder: (id) => {
        const orderIndex = get().orders.findIndex((o) => o.id === id);
        if (orderIndex === -1) return;
        const order = get().orders[orderIndex];

        set((state) => ({
          orders: state.orders.filter((o) => o.id !== id),
          lastDeletedOrder: order,
          lastDeletedOrderIndex: orderIndex
        }));

        get().addActivity({
          type: 'order',
          title: 'Order Deleted',
          description: `Order ${id} ($${order.amount.toLocaleString()}) was removed.`
        });
        get().updateKPIs();
      },
      undoDeleteOrder: () => {
        const { lastDeletedOrder, lastDeletedOrderIndex, orders } = get();
        if (!lastDeletedOrder) return;

        const updatedOrders = [...orders];
        updatedOrders.splice(lastDeletedOrderIndex, 0, lastDeletedOrder);

        set({
          orders: updatedOrders,
          lastDeletedOrder: null,
          lastDeletedOrderIndex: -1
        });

        get().addActivity({
          type: 'order',
          title: 'Order Restored',
          description: `Restored order ${lastDeletedOrder.id}.`
        });
        get().updateKPIs();
      },

      // Activity Feed Slice
      activities: initialActivities,
      addActivity: (activity) => {
        const newAct: Activity = {
          ...activity,
          id: `ACT-${Date.now()}`,
          timestamp: new Date().toISOString()
        };
        set((state) => ({
          activities: [newAct, ...state.activities.slice(0, 49)]
        }));
      },

      // KPIs Computation logic
      kpi: initialKPI,
      updateKPIs: () => {
        const orders = get().orders;
        const customers = get().customers;
        const deals = get().deals;

        // Total Revenue (Non-cancelled orders)
        const activeOrders = orders.filter(o => o.status !== 'Cancelled');
        const totalRevenue = activeOrders.reduce((sum, o) => sum + o.amount, 0);

        // Active Customers
        const activeCustomers = customers.filter(c => c.status === 'Active' || c.status === 'VIP').length;

        // New Customers This Month (July 2026)
        const newCustomersThisMonth = customers.filter(c => c.status !== 'Churned' && c.lastContact.startsWith('2026-07')).length;

        // Churn Rate
        const totalCust = customers.length;
        const churnedCust = customers.filter(c => c.status === 'Churned').length;
        const churnRate = totalCust > 0 ? parseFloat(((churnedCust / totalCust) * 100).toFixed(1)) : 0;

        // Advanced Metrics
        // MRR: Sum of customer mrr fields
        const mrr = customers.filter(c => c.subscriptionStatus === 'Active' || c.subscriptionStatus === 'Trial').reduce((sum, c) => sum + (c.mrr || 0), 0);
        const arr = mrr * 12;

        const activeSubscriptions = customers.filter(c => c.subscriptionStatus === 'Active').length;

        // Average Customer LTV
        const totalLtv = customers.reduce((sum, c) => sum + (c.ltv || 0), 0);
        const ltv = totalCust > 0 ? Math.round(totalLtv / totalCust) : 0;

        // ARPU
        const arpu = activeCustomers > 0 ? Math.round(mrr / activeCustomers) : 0;

        // Conversion Rate (Closed Won vs Closed Won + Closed Lost)
        const wonDeals = deals.filter(d => d.stage === 'Closed Won').length;
        const lostDeals = deals.filter(d => d.stage === 'Closed Lost').length;
        const totalClosedDeals = wonDeals + lostDeals;
        const conversionRate = totalClosedDeals > 0 ? parseFloat(((wonDeals / totalClosedDeals) * 100).toFixed(1)) : 0;

        const openDeals = deals.filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost').length;
        const closedDeals = totalClosedDeals;

        // Pipeline Value (Sum of values of all open deals)
        const pipelineValue = deals
          .filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
          .reduce((sum, d) => sum + d.value, 0);

        set({
          kpi: {
            totalRevenue,
            revenueGrowth: 14.8,
            activeCustomers,
            customerGrowth: 8.2,
            newCustomersThisMonth,
            newCustomerGrowth: 12.5,
            churnRate,
            churnGrowth: -1.2,
            mrr,
            mrrGrowth: 15.6,
            arr,
            arrGrowth: 15.6,
            activeSubscriptions,
            activeSubscriptionsGrowth: 10.4,
            ltv,
            arpu,
            conversionRate,
            openDeals,
            closedDeals,
            pipelineValue
          }
        });
      },

      // Settings Slice
      settings: {
        accentColor: 'indigo',
        emailNotifications: { marketing: false, security: true, updates: true },
        pushNotifications: { marketing: false, security: true, updates: false }
      },
      updateSettings: (updates) => {
        set((state) => ({
          settings: { ...state.settings, ...updates }
        }));
      },

      // Deals (Sales Pipeline) Slice
      deals: initialDeals,
      addDeal: (deal) => {
        const newDeal: Deal = {
          ...deal,
          id: `DEAL-${String(get().deals.length + 1).padStart(3, '0')}`
        };
        set((state) => ({ deals: [newDeal, ...state.deals] }));
        get().addActivity({
          type: 'customer',
          title: 'New Deal Registered',
          description: `Deal ${newDeal.id} ($${newDeal.value.toLocaleString()}) was created for ${newDeal.customerName}.`
        });
        get().updateKPIs();
      },
      updateDealStage: (id, stage) => {
        set((state) => ({
          deals: state.deals.map((d) => (d.id === id ? { ...d, stage } : d))
        }));
        const deal = get().deals.find(d => d.id === id);
        if (deal) {
          get().addActivity({
            type: 'customer',
            title: 'Pipeline Deal Shifted',
            description: `Deal ${id} (${deal.company}) moved to stage: ${stage}.`
          });
        }
        get().updateKPIs();
      },
      deleteDeal: (id) => {
        set((state) => ({
          deals: state.deals.filter((d) => d.id !== id)
        }));
        get().updateKPIs();
      },

      // Automations Slice
      workflows: initialWorkflows,
      automationLogs: initialAutomationLogs,
      toggleWorkflow: (id) => {
        set((state) => ({
          workflows: state.workflows.map((wf) => (wf.id === id ? { ...wf, isActive: !wf.isActive } : wf))
        }));
      },
      addAutomationLog: (log) => {
        const newLog: AutomationLog = {
          ...log,
          id: `LOG-${Date.now()}`,
          timestamp: new Date().toISOString()
        };
        set((state) => ({
          automationLogs: [newLog, ...state.automationLogs.slice(0, 49)]
        }));
      },

      // Team Slice
      teamReps: initialTeamReps,
      teamTasks: initialTeamTasks,
      addTask: (task) => {
        const newTask: TeamTask = {
          ...task,
          id: `TSK-${String(get().teamTasks.length + 1).padStart(3, '0')}`
        };
        set((state) => ({ teamTasks: [newTask, ...state.teamTasks] }));
      },
      toggleTask: (id) => {
        set((state) => ({
          teamTasks: state.teamTasks.map((t) => (t.id === id ? { ...t, status: t.status === 'Completed' ? 'Todo' : 'Completed' } : t))
        }));
      },
      deleteTask: (id) => {
        set((state) => ({
          teamTasks: state.teamTasks.filter((t) => t.id !== id)
        }));
      },

      // Billing Integration Slice
      billingInvoices: initialBillingInvoices,
      addBillingInvoice: (invoice) => {
        const newInvoice: BillingInvoice = {
          ...invoice,
          id: `INV-${String(get().billingInvoices.length + 1).padStart(3, '0')}`
        };
        set((state) => ({ billingInvoices: [newInvoice, ...state.billingInvoices] }));
      },

      // Communications Slice
      messages: initialMessages,
      addMessage: (msg) => {
        const newMsg: Message = {
          ...msg,
          id: `MSG-${Date.now()}`,
          timestamp: new Date().toISOString()
        };
        set((state) => ({ messages: [newMsg, ...state.messages] }));
      }
    }),
    {
      name: 'pulse-crm-store',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        customers: state.customers,
        orders: state.orders,
        activities: state.activities,
        settings: state.settings,
        activeSessions: state.activeSessions,
        deals: state.deals,
        workflows: state.workflows,
        automationLogs: state.automationLogs,
        teamReps: state.teamReps,
        teamTasks: state.teamTasks,
        billingInvoices: state.billingInvoices,
        messages: state.messages
      })
    }
  )
);
