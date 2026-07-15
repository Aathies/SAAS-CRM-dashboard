import { GoogleGenerativeAI } from '@google/generative-ai';
import type { KPI, Customer, Order } from '../types';

export async function generateAIInsights(
  kpi: KPI,
  customers: Customer[],
  orders: Order[]
): Promise<{ summary: string; action: string; isMock: boolean }> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE' || apiKey.trim() === '') {
    // Elegant fallback mock insights
    await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate API delay
    const totalRev = kpi.totalRevenue.toLocaleString();
    return {
      summary: `Revenue has grown to $${totalRev} (up ${kpi.revenueGrowth}%), primarily fueled by renewal contracts for Helix Biotech and Zola Logistics. Active customers have stabilized at ${kpi.activeCustomers} with a very low churn rate of ${kpi.churnRate}%.`,
      action: `Reach out to Olivia Vance (Stripe Co) who has 2 active orders this week. Propose an Enterprise subscription upgrade to capture higher contract value before Q3.`,
      isMock: true
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }, { apiVersion: 'v1' });

    const activeCustNames = customers.filter(c => c.status === 'Active').map(c => `${c.name} (${c.company})`).join(', ');
    const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;
    const processingOrdersCount = orders.filter(o => o.status === 'Processing').length;

    const prompt = `
      You are an elite AI business analyst integrated into a SaaS CRM named PulseCRM.
      Analyze the following current CRM data and output a JSON object containing exactly two keys:
      "summary": A 2-3 sentence business health summary based on these statistics.
      "action": A single, high-impact recommended action (e.g. follow up with a specific client or handle pending orders).

      Here is the current state:
      - Total Revenue: $${kpi.totalRevenue} (Growth: ${kpi.revenueGrowth}%)
      - Active Customers: ${kpi.activeCustomers} (Growth: ${kpi.customerGrowth}%)
      - New Customers This Month: ${kpi.newCustomersThisMonth}
      - Churn Rate: ${kpi.churnRate}% (Change: ${kpi.churnGrowth}%)
      - Key Active Clients: [${activeCustNames}]
      - Orders Breakdown: ${pendingOrdersCount} Pending, ${processingOrdersCount} Processing.

      Make the suggestion sound professional, data-driven, and highly actionable.
      Return ONLY valid JSON in this exact structure:
      {
        "summary": "...",
        "action": "..."
      }
      Do not include markdown wrappers like \`\`\`json. Output raw JSON text.
    `;

    const result = await model.generateContent(prompt);
    const textResponse = result.response.text().trim();
    
    // Parse response cleanly
    // In case the response is wrapped in markdown formatting, strip it
    let cleanJsonStr = textResponse;
    if (cleanJsonStr.startsWith('```json')) {
      cleanJsonStr = cleanJsonStr.replace(/^```json/, '').replace(/```$/, '');
    } else if (cleanJsonStr.startsWith('```')) {
      cleanJsonStr = cleanJsonStr.replace(/^```/, '').replace(/```$/, '');
    }
    cleanJsonStr = cleanJsonStr.trim();

    const parsed = JSON.parse(cleanJsonStr);
    return {
      summary: parsed.summary || 'Metrics are looking solid across the board, with stable customer retention and healthy order progression.',
      action: parsed.action || 'Check in with lead accounts to drive more subscription upgrades.',
      isMock: false
    };
  } catch (error) {
    console.error('Failed to generate insights with Gemini API:', error);
    // Fallback on failure
    return {
      summary: `Revenue is currently $${kpi.totalRevenue.toLocaleString()} (+${kpi.revenueGrowth}%). Active customers count is ${kpi.activeCustomers} and churn rate is ${kpi.churnRate}%. (API call failed, running locally)`,
      action: `Review processing orders like ORD-4100 to ensure fast shipping times and maintain customer satisfaction.`,
      isMock: true
    };
  }
}
