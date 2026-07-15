export interface Note {
  id: string;
  content: string;
  date: string;
}

export type CustomerStatus = 'Active' | 'Lead' | 'Churned' | 'VIP' | 'Trial' | 'Pending' | 'At Risk';

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone?: string;
  status: CustomerStatus;
  ltv: number;
  lastContact: string;
  avatar?: string;
  tags: string[];
  notes: Note[];
  orderIds: string[];
  
  // Enterprise/SaaS Fields
  country?: string;
  industry?: string;
  plan?: 'Free' | 'Starter' | 'Growth' | 'Enterprise';
  subscriptionStatus?: 'Active' | 'Trial' | 'Cancelled' | 'At Risk';
  mrr?: number;
  arr?: number;
  healthScore?: number;
  renewalDate?: string;
  lastLogin?: string;
  lastActivity?: string;
  assignedRep?: string;
  totalOrders?: number;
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
  
  // Enterprise/SaaS Fields
  product?: string;
  plan?: 'Free' | 'Starter' | 'Growth' | 'Enterprise';
  billingCycle?: 'Monthly' | 'Annual';
  paymentMethod?: 'Credit Card' | 'PayPal' | 'Bank Transfer';
  renewalDate?: string;
  subscriptionStatus?: 'Active' | 'Trial' | 'Cancelled' | 'At Risk';
}

export interface Activity {
  id: string;
  type: 'customer' | 'order' | 'payment' | 'system' | 'automation';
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
  
  // Advanced Metrics
  mrr: number;
  mrrGrowth: number;
  arr: number;
  arrGrowth: number;
  activeSubscriptions: number;
  activeSubscriptionsGrowth: number;
  ltv: number; // average
  arpu: number;
  conversionRate: number;
  openDeals: number;
  closedDeals: number;
  pipelineValue: number;
}

// Sales Pipeline Deal
export interface Deal {
  id: string;
  customerName: string;
  company: string;
  value: number;
  stage: 'Lead' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
  expectedClose: string;
  rep: string;
  priority: 'Low' | 'Medium' | 'High';
}

// Workflow Automation Card
export interface Workflow {
  id: string;
  name: string;
  trigger: string;
  action: string;
  isActive: boolean;
  lastRun?: string;
}

// Automation log
export interface AutomationLog {
  id: string;
  workflowName: string;
  status: 'Success' | 'Failed';
  timestamp: string;
  details: string;
}

// Team Representative
export interface TeamRep {
  name: string;
  role: string;
  dealsClosed: number;
  revenue: number;
  quota: number; // target revenue
  avatar: string;
}

// Task for Team Coordinate
export interface TeamTask {
  id: string;
  title: string;
  assignedTo: string;
  dueDate: string;
  status: 'Todo' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
}

// Billing Invoice
export interface BillingInvoice {
  id: string;
  customerName: string;
  amount: number;
  status: 'Paid' | 'Failed' | 'Refunded' | 'Pending';
  date: string;
  gateway: 'Stripe' | 'Chargebee' | 'Razorpay';
}

// Communication timeline item
export interface Message {
  id: string;
  customerId?: string;
  customerName: string;
  channel: 'email' | 'chat' | 'sms' | 'meeting' | 'comment';
  sender: 'User' | 'Client' | 'System';
  subject?: string;
  body: string;
  timestamp: string;
}
