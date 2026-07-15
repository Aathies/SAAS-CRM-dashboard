import type { Customer, Order, Activity, KPI } from '../types';

export const initialCustomers: Customer[] = [];

export const initialOrders: Order[] = [];

export const initialActivities: Activity[] = [];

export const initialKPI: KPI = {
  totalRevenue: 0,
  revenueGrowth: 0,
  activeCustomers: 0,
  customerGrowth: 0,
  newCustomersThisMonth: 0,
  newCustomerGrowth: 0,
  churnRate: 0,
  churnGrowth: 0
};
