import { NextRequest, NextResponse } from 'next/server';

let _clientPromise: Promise<any> | null = null;

async function getClient() {
  if (!_clientPromise) {
    _clientPromise = (async () => {
      const { default: OpenAI } = await import('openai');
      return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: 'https://api.deepseek.com/v1',
      });
    })();
  }
  return _clientPromise;
}

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();
    const annualIncome = inputs?.annualIncome || '';
    const filingStatus = inputs?.filingStatus || '';
    const plannedDonations = inputs?.plannedDonations || '';
    const assets = inputs?.assets || '';
    const donationType = inputs?.donationType || '';

    const prompt = `You are a tax-smart charitable giving advisor. Calculate and optimize charitable donations based on:

Annual Income: $${annualIncome}
Filing Status: ${filingStatus}
Planned Charitable Donations: ${plannedDonations || 'Not specified'}
Total Assets: $${assets || 'Not specified'}
Donation Type: ${donationType || 'Cash donations'}

Provide:
1. Estimated tax benefit from charitable donations (based on marginal tax rate)
2. Standard vs itemized deduction analysis (which saves more)
3. Qualified Charitable Distribution (QCD) recommendation if applicable (for age 70.5+)
4. Donation bunching strategy to maximize deductions
5. Best charitable vehicles (donor-advised fund, private foundation, etc.)
6. Year-round giving strategy to optimize tax benefits
7. Documentation and receipt requirements
8. Maximum deductible amount based on income limits (60% AGI for cash, 30% for appreciated assets)

Use realistic 2024-2025 tax brackets. Be specific with dollar estimates.`;

    const client = await getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });
    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
