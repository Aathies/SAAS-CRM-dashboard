import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Customer, Order, Activity, KPI, OrderStatus } from '../types';
import { initialCustomers, initialOrders, initialActivities, initialKPI } from '../data/mockData';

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
  theme: 'light' | 'dark' | 'system';
  accentColor: string; // hex or tailwind class name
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
          }
        });
      },
      logout: () => {
        set({ isAuthenticated: false, user: null });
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
          notes: []
        };
        set((state) => {
          const updated = [newCustomer, ...state.customers];
          return { customers: updated };
        });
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
              // merge unique tags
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
          // merge and prevent duplicate email/id conflicts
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
              tags: c.tags || ['Imported']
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
              // Prevent duplicate status step in history if latest is same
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

        // Trigger log event
        const order = get().orders.find((o) => o.id === id);
        if (order) {
          get().addActivity({
            type: 'order',
            title: `Order status: ${status}`,
            description: `Order ${id} for ${order.customerName} updated to ${status}.`
          });
        }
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
          activities: [newAct, ...state.activities.slice(0, 49)] // Cap at 50 activities
        }));
      },

      // KPIs Computation logic
      kpi: initialKPI,
      updateKPIs: () => {
        const orders = get().orders;
        const customers = get().customers;

        // Compute total revenue (Completed & Shipped & Processing & Pending - let's count all non-cancelled)
        const activeOrders = orders.filter(o => o.status !== 'Cancelled');
        const totalRevenue = activeOrders.reduce((sum, o) => sum + o.amount, 0);

        // Active customers (status is Active)
        const activeCustomers = customers.filter(c => c.status === 'Active').length;

        // New customers (e.g. registered in July 2026, let's look at lastContact or tag)
        // For simplicity: active customers that are not churned and have tags of Leads/Active
        const newCustomersThisMonth = customers.filter(c => c.status !== 'Churned' && c.lastContact.startsWith('2026-07')).length;

        // Churn rate
        const totalCust = customers.length;
        const churnedCust = customers.filter(c => c.status === 'Churned').length;
        const churnRate = totalCust > 0 ? parseFloat(((churnedCust / totalCust) * 100).toFixed(1)) : 0;

        set({
          kpi: {
            totalRevenue,
            revenueGrowth: 14.2, // Mock growth values relative to previous Q
            activeCustomers,
            customerGrowth: 6.8,
            newCustomersThisMonth,
            newCustomerGrowth: 18.5,
            churnRate,
            churnGrowth: -0.4
          }
        });
      },

      // Settings Slice
      settings: {
        theme: 'dark', // default theme
        accentColor: '#4F46E5', // indigo default
        emailNotifications: { marketing: false, security: true, updates: true },
        pushNotifications: { marketing: false, security: true, updates: false }
      },
      updateSettings: (updates) => {
        set((state) => ({
          settings: { ...state.settings, ...updates }
        }));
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
        activeSessions: state.activeSessions
      })
    }
  )
);
