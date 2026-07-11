const db = require('./DatabaseConnection');
const mockDb = require('./MockDatabase');
const { LearningModule, UserProgress } = require('../domain/Learning');

// Pre-seeded local modules for all 10 topics if database is not active
const defaultModules = [
  {
    id: 'l-stocks-101',
    title: 'Stocks 101: Shares & Exchanges',
    description: 'An absolute beginner guide to what stocks are, how companies go public, and why stock prices change.',
    category: 'Stock Market',
    difficulty: 'beginner',
    content: {
      explanation: 'A stock or share represents fractional ownership of a company. When you buy a stock, you become a shareholder. Companies issue stocks to raise cash for expansion. These shares trade on stock exchanges (like the NYSE, BSE, or NSE) where buyers and sellers match. Prices fluctuate based on supply and demand: if a company is performing well, more people want to buy its shares, pushing the price up.',
      examples: [
        'If Apple has 1,000 shares outstanding and you buy 10, you own exactly 1% of Apple. If Apple makes a profit, you might get a portion of it as a cash dividend.'
      ],
      quiz: [
        { question: 'What does buying a stock represent?', options: ['A loan to a company', 'Fractional ownership of a company', 'An insurance policy'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-crypto-101',
    title: 'Crypto 101: Bitcoin & Blockchain',
    description: 'Learn the basics of digital currencies, Bitcoin, and how blockchain networks work without any jargon.',
    category: 'Crypto',
    difficulty: 'beginner',
    content: {
      explanation: 'Cryptocurrency is digital money that does not rely on a central bank or government. Bitcoin was the first cryptocurrency, created in 2009. Instead of a single bank keeping track of balances, a decentralized ledger called a blockchain is maintained across thousands of computers globally. Transactions are secured using cryptography and verified by network participants (mining).',
      examples: [
        'Sending Bitcoin to someone is like sending an email directly to them; there is no bank or processor in between acting as a gatekeeper.'
      ],
      quiz: [
        { question: 'Who controls the Bitcoin network?', options: ['The Federal Reserve', 'A decentralized global network of computers', 'A single tech company'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-commodities-101',
    title: 'Commodities 101: Gold, Oil & Assets',
    description: 'Learn about tangible physical assets like gold, silver, and crude oil, and how they protect against inflation.',
    category: 'Commodities',
    difficulty: 'beginner',
    content: {
      explanation: 'Commodities are basic physical goods used in commerce that are interchangeable with other goods of the same type. They are categorized into Hard Commodities (like Gold, Silver, Copper, and Crude Oil) and Soft Commodities (like Wheat, Coffee, Sugar). Investors trade commodities to diversify portfolios or hedge against inflation since tangible goods tend to hold their value when paper currencies weaken.',
      examples: [
        'Gold is often called a safe haven asset because during times of economic crisis or high inflation, its physical scarcity makes it highly sought after, protecting investor wealth.'
      ],
      quiz: [
        { question: 'Which of the following is considered a hard commodity?', options: ['Wheat', 'Crude Oil', 'Coffee beans'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-jargon-101',
    title: 'Finance Terms: Assets, Profit & Margin',
    description: 'A simple dictionary and guide explaining basic financial terms like Assets, Liabilities, Revenue, Profit, and Margins.',
    category: 'Personal Finance',
    difficulty: 'beginner',
    content: {
      explanation: 'To understand finance, you need to know a few basic terms: Assets are things you own that have value (like cash or property). Liabilities are things you owe to others (like loans). Revenue is the total money a business receives from sales. Profit is the money left over after paying all expenses. Profit Margin is the percentage of revenue that turns into profit.',
      examples: [
        'If you sell a lemonade cup for $10 (Revenue) and it cost $3 to make (Expense), your Profit is $7. Your Profit Margin is 70% ($7 / $10).'
      ],
      quiz: [
        { question: 'What is a financial liability?', options: ['Money owed to others like a debt', 'Property owned by an individual', 'Total quarterly sales revenue'], answer: 0 }
      ]
    }
  },
  {
    id: 'l-banking',
    title: 'Commercial Banking Operations',
    description: 'Understand how commercial banks function, generate credit, and handle fractional reserve models.',
    category: 'Banking',
    difficulty: 'beginner',
    content: {
      explanation: 'Commercial banks act as financial intermediaries. They accept customer deposits (liability) and issue loans (assets). Under fractional reserve banking, a bank is only required to keep a fraction of deposits in reserve cash, lending out the remainder. This credit multiplier effect expands overall money supply in the economy.',
      examples: [
        'If you deposit $1,000 in a bank with a 10% Reserve Ratio, the bank reserves $100 and lends out $900. This $900 is deposited elsewhere, creating another credit expansion cycle.'
      ],
      quiz: [
        { question: 'What is a bank’s primary asset category?', options: ['Customer deposits', 'Outstanding loans issued', 'Physical bank branches'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-investment',
    title: 'Investment Asset Classes',
    description: 'Introduction to Equity, Fixed Income, Real Estate, and Commodity asset allocations.',
    category: 'Investment',
    difficulty: 'beginner',
    content: {
      explanation: 'Asset allocation is the process of distributing investment capitals among different asset categories. Equities represent ownership stakes offering high risk/return. Fixed Income (Bonds) are loans to governments/companies offering stable interest. Commodities (Gold/Oil) act as inflation hedges.',
      examples: [
        'An aggressive investor might assign a 80% stock and 20% bond split, whereas a conservative retiree would choose 30% stocks and 70% bonds to preserve capital.'
      ],
      quiz: [
        { question: 'Which asset class is historically considered the strongest long-term hedge against high inflation?', options: ['Corporate Bonds', 'Cash Deposits', 'Commodities and Real Estate'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-mutualfunds',
    title: 'Mutual Funds & NAV Analysis',
    description: 'Learn the mechanics of equity, debt, hybrid mutual funds, and Net Asset Value (NAV).',
    category: 'Mutual Funds',
    difficulty: 'intermediate',
    content: {
      explanation: 'Mutual Funds are collective investment pools. The fund price is expressed as Net Asset Value (NAV), computed daily as (Total Assets - Total Liabilities) / Outstanding Units. Expense ratios represent the annual fee charged by asset managers to operate the fund.',
      examples: [
        'An Equity Mutual Fund holding $100 million in stocks with 1 million retail units has a NAV of $100. If the holdings rise to $110 million, the NAV adjusts to $110.'
      ],
      quiz: [
        { question: 'What does a mutual fund’s Expense Ratio represent?', options: ['The commission charged to buy units', 'The annual operating fee deducted from NAV', 'The penalty fee for early redemption'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-stockmarket',
    title: 'Stock Market & Equity Valuations',
    description: 'Learn how order books match trades, market capitalization, and dividends.',
    category: 'Stock Market',
    difficulty: 'intermediate',
    content: {
      explanation: 'Stock markets facilitate capital formation. Equity valuation uses market capitalization: Outstanding Shares x Price. Liquid stock exchanges match buyers and sellers using an automated limit order book matching bids and asks.',
      examples: [
        'Company X has 10 million shares trading at $50 per share. Its market capitalization is $500 million. If it earns $25 million annually, its price-to-earnings (P/E) multiplier is 20x.'
      ],
      quiz: [
        { question: 'What does a bid-ask spread represent?', options: ['The broker transaction commission', 'The difference between the highest bid price and lowest ask price', 'The regulatory transaction tax'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-tradefinance',
    title: 'Trade Finance & Letters of Credit',
    description: 'Understand global import-export risk mitigations, Letters of Credit, and Bills of Lading.',
    category: 'Trade Finance',
    difficulty: 'advanced',
    content: {
      explanation: 'Trade Finance mitigates payment risks in international commerce. A Letter of Credit (LC) is a financial guarantee issued by the importer’s bank to pay the exporter once shipping documentation (such as a Bill of Lading) proves cargo dispatch.',
      examples: [
        'A buyer in India purchases heavy machinery from Germany. The Indian bank issues an LC to the German seller. Once the machinery ships, the German seller presents the Bill of Lading to receive guaranteed payment.'
      ],
      quiz: [
        { question: 'Who issues a Letter of Credit?', options: ['The exporter’s shipping agent', 'The importer’s bank', 'The international chambers of commerce'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-economics',
    title: 'Macroeconomics: GDP, Inflation & Central Banks',
    description: 'Learn aggregate demand, supply indicators, interest rates, and Keynesian loops.',
    category: 'Economics',
    difficulty: 'intermediate',
    content: {
      explanation: 'Macroeconomics evaluates aggregate national outputs. Gross Domestic Product (GDP) = Consumption + Investment + Government Spending + Net Exports. Inflation represents general consumer purchasing power decays, managed by central banks via discount rates.',
      examples: [
        'To curb high 8% inflation, a central bank increases benchmark lending rates. This dampens consumption, cools labor markets, and pushes inflation back down.'
      ],
      quiz: [
        { question: 'What is the standard formula for national GDP?', options: ['GDP = Assets + Liabilities', 'GDP = C + I + G + (X - M)', 'GDP = Revenue - Cost of Goods Sold'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-taxation',
    title: 'Corporate and Individual Taxation Systems',
    description: 'Differentiate direct vs indirect taxes, income tax brackets, and capital gains structures.',
    category: 'Taxation',
    difficulty: 'beginner',
    content: {
      explanation: 'Taxation provides public capital funding. Direct taxes (Income, Corporate, Capital Gains) are paid directly by the earning entity. Indirect taxes (GST, VAT) are levied on goods transactions. Capital Gains are split into Short-Term (STCG) and Long-Term (LTCG) based on asset holding durations.',
      examples: [
        'Selling a stock held for 6 months triggers a Short-Term Capital Gains tax, which carries a higher percentage rate compared to holding the asset for over 12 months (LTCG).'
      ],
      quiz: [
        { question: 'Which tax category does Goods & Services Tax (GST) fall under?', options: ['Direct taxation', 'Indirect taxation', 'Wealth inheritance tax'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-budget',
    title: 'Government Budgeting & Deficits',
    description: 'Analyze fiscal deficits, capital expenditures (CapEx), and budget balances.',
    category: 'Budget',
    difficulty: 'intermediate',
    content: {
      explanation: 'A government budget allocates annual fiscal resources. Capital Expenditure (CapEx) builds long-term economic assets (roads, railways). Revenue Expenditure covers daily operational costs. A Fiscal Deficit occurs when total expenditures exceed total non-borrowed tax revenues.',
      examples: [
        'If a nation collects $80 billion in taxes but spends $100 billion, it records a $20 billion Fiscal Deficit, funded by issuing government bonds to institutional markets.'
      ],
      quiz: [
        { question: 'How is a fiscal deficit typically funded?', options: ['By printing physical cash immediately', 'By issuing government treasury bonds to investors', 'By liquidating national gold reserves'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-ratios',
    title: 'Financial Ratios analysis',
    description: 'Calculate P/E, P/B, Debt-to-Equity, and Liquidity ratios (Current and Quick ratios).',
    category: 'Financial Ratios',
    difficulty: 'intermediate',
    content: {
      explanation: 'Financial ratios measure operational efficiency. Price-to-Earnings (P/E) evaluates stock valuation relative to profits. Debt-to-Equity indicates capital leverage risk. Liquidity (Current Ratio = Current Assets / Current Liabilities) evaluates short-term repayment capacities.',
      examples: [
        'Company A has $200k in cash and inventory, and $100k in trade debts due this year. Its Current Ratio is 2.0x, indicating comfortable short-term liquidity buffer.'
      ],
      quiz: [
        { question: 'Which ratio is best suited to measure corporate leverage risk?', options: ['Price-to-Earnings Ratio', 'Debt-to-Equity Ratio', 'Operating Margin Ratio'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-insurance',
    title: 'Insurance Underwriting & Risk Pools',
    description: 'Learn life, health, and general insurance principles, premiums, and deductibles.',
    category: 'Insurance',
    difficulty: 'beginner',
    content: {
      explanation: 'Insurance operates on risk-pooling concepts. Large cohorts pay regular premiums into a central fund. Actuarial modeling calculates risk probabilities. If a negative event occurs, the fund reimburses the insured, offset by deductibles (the initial amount paid by the policyholder).',
      examples: [
        'A health policy has a $500 deductible. If a hospital bill totals $2,500, the policyholder pays the first $500, and the insurer covers the remaining $2,000.'
      ],
      quiz: [
        { question: 'What is an insurance policy deductible?', options: ['The monthly fee to keep coverage active', 'The amount the policyholder pays out-of-pocket before insurance starts paying', 'The maximum limit the insurer will ever reimburse'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-greeks',
    title: 'Trading Options Greeks',
    description: 'Master Delta, Gamma, Theta, and Vega risk indicators for derivatives management.',
    category: 'Stock Market',
    difficulty: 'advanced',
    content: {
      explanation: 'Options Greeks measure derivative price sensitivities relative to underlying variables. Delta evaluates price changes. Gamma tracks Delta acceleration. Theta measures temporal decay (time value decay). Vega quantifies sensitivity to implied volatility metrics.',
      examples: [
        'A call option with a 0.50 Delta will increase by $0.50 for every $1.00 increase in the underlying stock price.'
      ],
      quiz: [
        { question: 'Which option Greek measures time-decay risk?', options: ['Delta', 'Vega', 'Theta'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-behavioral',
    title: 'Behavioral Finance & Biases',
    description: 'Study cognitive errors, market anomalies, herd behavior, and loss aversion.',
    category: 'Investment',
    difficulty: 'intermediate',
    content: {
      explanation: 'Behavioral Finance combines psychology and economic models. Standard theories assume rational agents, but actual markets display cognitive biases. Loss Aversion causes investors to fear losses twice as much as they value equivalent gains, resulting in holding onto losing assets for too long.',
      examples: [
        'Herd behavior during bubble cycles forces retail investors to buy overvalued tech stocks solely because others are doing so, ignoring intrinsic values.'
      ],
      quiz: [
        { question: 'What does loss aversion describe?', options: ['Selling winning shares too early', 'Fearing financial losses more than appreciating equal gains', 'Diversifying assets excessively'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-defi',
    title: 'Cryptocurrency & DeFi Mechanics',
    description: 'Analyze blockchain layers, smart contracts, and liquidity pool token locks.',
    category: 'Investment',
    difficulty: 'advanced',
    content: {
      explanation: 'Decentralized Finance (DeFi) uses automated smart contracts on public blockchains (like Ethereum) to replicate traditional banking tools (lending, trading) without brokers. Liquidity pools lock token pairs to facilitate automated market maker (AMM) swaps.',
      examples: [
        'A user locks equal parts ETH and USDC in a Uniswap liquidity pool to earn protocol swap fees, exposed to impermanent loss risk.'
      ],
      quiz: [
        { question: 'What executes transactions in DeFi without central intermediaries?', options: ['Stock market clearinghouses', 'Automated smart contracts', 'Central bank payment gateways'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-vc',
    title: 'Venture Capital & Valuations',
    description: 'Learn funding rounds, dilution charts, and valuation caps on convertible notes.',
    category: 'Investment',
    difficulty: 'advanced',
    content: {
      explanation: 'Venture Capital funds early-stage startups. Startups raise capital in successive series (Seed, A, B). Valuation caps on SAFEs (Simple Agreements for Future Equity) protect early investors by setting a maximum conversion price into stock during later priced rounds.',
      examples: [
        'An angel investor puts $100k into a SAFE with a $5M valuation cap. If Series A prices the company at $10M, the angel converts shares at the lower $5M cap, doubling their equity yield.'
      ],
      quiz: [
        { question: 'What does a SAFE valuation cap accomplish?', options: ['Limits the maximum capital a startup can raise', 'Protects early investors by setting a price ceiling for stock conversions', 'Fixes the interest coupon rate on debt notes'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-compounding',
    title: 'Compound Interest & Time Value',
    description: 'Understand simple vs compound interest and how the time value of money grows wealth.',
    category: 'Investment',
    difficulty: 'beginner',
    content: {
      explanation: 'Simple interest is earned only on the initial principal. Compound interest is earned on both the principal and the accumulated interest from previous periods (interest on interest). The Time Value of Money (TVM) states that a dollar today is worth more than a dollar tomorrow because of its earning capacity.',
      examples: [
        'Investing $1,000 at a 10% annual compound rate yields $100 in Year 1. In Year 2, you earn 10% on $1,100 ($110), totaling $1,210 instead of $1,200 under simple interest.'
      ],
      quiz: [
        { question: 'What is the primary difference between simple and compound interest?', options: ['Simple interest rates are higher', 'Compound interest earns return on previously accumulated interest as well as principal', 'Simple interest is only used by central banks'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-bankaccounts',
    title: 'Savings vs. Current Accounts',
    description: 'Learn the differences between deposit accounts, interest rates, and banking features.',
    category: 'Banking',
    difficulty: 'beginner',
    content: {
      explanation: 'Savings Accounts are designed for individuals to store money and earn modest interest, carrying restrictions on monthly withdrawal volumes. Current (Checking) Accounts are intended for businesses and daily transactions, offering unlimited access, overdraft limits, but zero interest yield.',
      examples: [
        'An individual saves ₹100,000 in a savings account to earn 3% interest annually. A retail store opens a current account with overdraft limits to process 100 customer payments daily.'
      ],
      quiz: [
        { question: 'Which account type is best suited for high-frequency business transactions?', options: ['Savings Account', 'Fixed Deposit Account', 'Current Account'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-stocksbonds',
    title: 'Stocks vs. Bonds Explained',
    description: 'Differentiate between equity ownership shares and fixed-income debt instruments.',
    category: 'Stock Market',
    difficulty: 'beginner',
    content: {
      explanation: 'A Stock (Equity) represents fractional ownership in a corporation; shareholders benefit from growth via dividends and stock price rises but carry loss risks. A Bond (Debt) is a loan to a company or government; bondholders receive regular interest coupon payments and a return of principal at maturity, carrying lower risk.',
      examples: [
        'Buying 100 shares of Apple makes you an equity co-owner. Buying an Apple corporate bond makes you a creditor whom Apple promises to pay 4% interest yearly.'
      ],
      quiz: [
        { question: 'What status does a bondholder have relative to the issuing company?', options: ['Equity partner', 'Creditor', 'Board director'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-bankingterms',
    title: 'CRR, SLR & Central Bank Tools',
    description: 'Understand the standard policy ratios used by central banks to manage liquidity.',
    category: 'Banking',
    difficulty: 'beginner',
    content: {
      explanation: 'Central banks control money supplies using statutory requirements. Cash Reserve Ratio (CRR) is the percentage of total customer deposits commercial banks must keep in cash vault reserves at the central bank. Statutory Liquidity Ratio (SLR) is the percentage they must invest in liquid government securities.',
      examples: [
        'If the CRR is set at 4.5%, a bank with ₹1,000,000 in deposits must keep ₹45,000 locked inside the Reserve Bank of India vault, reducing the capital it can lend out.'
      ],
      quiz: [
        { question: 'What is Cash Reserve Ratio (CRR)?', options: ['The interest rate charged to retail borrowers', 'The percentage of deposits banks must hold in cash reserves at the central bank', 'The fee banks charge to manage savings deposits'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-personalbudget',
    title: 'Personal Finance & The 50/30/20 Rule',
    description: 'Learn the basic guidelines for managing personal income, expenditures, and savings.',
    category: 'Budget',
    difficulty: 'beginner',
    content: {
      explanation: 'The 50/30/20 rule is a simple budget roadmap: Allocate 50% of your net income to Needs (rent, bills, groceries), 30% to Wants (dining, hobbies, subscriptions), and 20% to Savings, investments, and debt payments. Establishing an emergency fund of 3-6 months of expenses is the first priority.',
      examples: [
        'Earning ₹50,000 monthly means spending ₹25,000 on core survival needs, keeping ₹15,000 for leisure and shopping, and directing ₹10,000 to investment accounts.'
      ],
      quiz: [
        { question: 'Under the 50/30/20 rule, which category should receive 20% of your income?', options: ['Discretionary lifestyle wants', 'Rent and essential utilities', 'Savings, investments, and debt paydown'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-basicglossary',
    title: 'Core Financial Terminology',
    description: 'Learn the foundational vocabulary used in banking, assets, and liabilities.',
    category: 'Financial Ratios',
    difficulty: 'beginner',
    content: {
      explanation: 'Understanding basic terminology is essential. Assets are things you own that carry economic value (cash, stocks, property). Liabilities are things you owe to others (loans, credit card balances). Net Worth is computed as Assets minus Liabilities. Liquidity indicates how quickly an asset can convert to cash without price discounts.',
      examples: [
        'A house worth $300,000 is an Asset. A mortgage debt of $200,000 is a Liability. The owner’s Net Worth in the house is $100,000. Cash is perfectly liquid, whereas the house is highly illiquid.'
      ],
      quiz: [
        { question: 'How is an individual’s Net Worth calculated?', options: ['Total Income minus Tax deductions', 'Total Assets minus Total Liabilities', 'Monthly Savings multiplied by interest rates'], answer: 1 }
      ]
    }
  }
];

class LearningRepository {
  async getModules(userId) {
    let modulesList = [];
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM learning_modules');
        modulesList = rows.map(r => new LearningModule(r));
      } catch (err) {
        // Fallback
      }
    }
    if (modulesList.length === 0) {
      modulesList = mockDb.learningModules.map(m => new LearningModule(m));
    }
    if (modulesList.length === 0) {
      modulesList = defaultModules.map(m => new LearningModule(m));
    }

    // Map user progress
    let progressList = [];
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM user_learning_progress WHERE user_id = $1', [userId]);
        progressList = rows.map(r => new UserProgress(r));
      } catch (err) {
        // Fallback
      }
    } else {
      progressList = mockDb.userLearningProgress.filter(p => p.user_id === userId).map(p => new UserProgress(p));
    }

    // Combine
    return modulesList.map(m => {
      const prog = progressList.find(p => p.module_id === m.id);
      return {
        ...m,
        progress: prog || null
      };
    });
  }

  async getModuleById(id, userId) {
    let moduleItem = null;
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM learning_modules WHERE id = $1', [id]);
        if (rows.length > 0) moduleItem = new LearningModule(rows[0]);
      } catch (err) {
        // Fallback
      }
    }
    if (!moduleItem) {
      const found = mockDb.learningModules.find(m => m.id === id) || defaultModules.find(m => m.id === id);
      if (found) moduleItem = new LearningModule(found);
    }

    if (!moduleItem) return null;

    // Get progress
    let progress = null;
    if (db.isOnline()) {
      try {
        const { rows } = await db.query(
          'SELECT * FROM user_learning_progress WHERE user_id = $1 AND module_id = $2',
          [userId, id]
        );
        if (rows.length > 0) progress = new UserProgress(rows[0]);
      } catch (err) {
        // Fallback
      }
    } else {
      const found = mockDb.userLearningProgress.find(p => p.user_id === userId && p.module_id === id);
      if (found) progress = new UserProgress(found);
    }

    return {
      ...moduleItem,
      progress
    };
  }

  async saveProgress(userId, moduleId, status, quizScore) {
    const now = new Date();
    if (db.isOnline()) {
      try {
        const queryText = `
          INSERT INTO user_learning_progress (user_id, module_id, status, quiz_score, completed_at)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (user_id, module_id) DO UPDATE SET
            status = EXCLUDED.status,
            quiz_score = EXCLUDED.quiz_score,
            completed_at = EXCLUDED.completed_at
          RETURNING *;
        `;
        const { rows } = await db.query(queryText, [userId, moduleId, status, quizScore, now]);
        return new UserProgress(rows[0]);
      } catch (err) {
        // Fallback
      }
    }

    const existingIndex = mockDb.userLearningProgress.findIndex(p => p.user_id === userId && p.module_id === moduleId);
    const progress = { user_id: userId, module_id: moduleId, status, quiz_score: quizScore, completed_at: now };
    
    if (existingIndex > -1) {
      mockDb.userLearningProgress[existingIndex] = progress;
    } else {
      mockDb.userLearningProgress.push(progress);
    }
    return new UserProgress(progress);
  }
}

module.exports = new LearningRepository();
module.exports.defaultModules = defaultModules;
