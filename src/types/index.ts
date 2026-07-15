export interface Note {
  id: string;
  content: string;
  date: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone?: string;
  status: 'Active' | 'Lead' | 'Churned';
  ltv: number;
  lastContact: string;
  avatar?: string;
  tags: string[];
  notes: Note[];
  orderIds: string[];
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface OrderHistoryItem {
  status: OrderStatus;
  timestamp: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  date: string;
  status: OrderStatus;
  amount: number;
  history: OrderHistoryItem[];
}

export interface Activity {
  id: string;
  type: 'customer' | 'order' | 'payment';
  title: string;
  description: string;
  timestamp: string;
}

export interface KPI {
  totalRevenue: number;
  revenueGrowth: number; // percentage
  activeCustomers: number;
  customerGrowth: number; // percentage
  newCustomersThisMonth: number;
  newCustomerGrowth: number; // percentage
  churnRate: number;
  churnGrowth: number; // percentage
}
