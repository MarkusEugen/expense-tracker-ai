import { Category } from '@/types/expense';

interface CsvRow {
  [key: string]: string;
}

export interface ImportedExpense {
  date: string;
  description: string;
  amount: number;
  category: Category;
  selected: boolean;
}

function parseCSV(text: string): CsvRow[] {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const rows: CsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: CsvRow = {};
    headers.forEach((h, idx) => {
      row[h.trim()] = (values[idx] || '').trim();
    });
    rows.push(row);
  }
  return rows;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        result.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
  }
  result.push(current);
  return result;
}

const CATEGORY_RULES: { pattern: RegExp; category: Category }[] = [
  // Food & Groceries
  { pattern: /edeka|rewe|penny|netto|lidl|aldi|tegut|rossmann|dm-drogerie/i, category: 'Food' },
  { pattern: /backwerk|höflinger|rischarts|brezelina|backhaus|bäck/i, category: 'Food' },
  { pattern: /starbucks|cafe|coffee|restaurant|bistro|cooking|catering|thali|kebab|koefte|vogler|go asia|sangeet|bindaas|hirschgart|mint club|yormas/i, category: 'Food' },
  // Transportation
  { pattern: /db vertrieb|bahn|verkehrsge|mvg|train transfer/i, category: 'Transportation' },
  { pattern: /dhl|deutsche post/i, category: 'Shopping' },
  // Entertainment
  { pattern: /ticket|kino|comedy|netflix|apple\.com|jkcomedyclub|tollwood|epyc/i, category: 'Entertainment' },
  // Shopping
  { pattern: /amazon|amzn|woolworth|decathlon|butlers|lovable|etsy|ebay|schum euroshop/i, category: 'Shopping' },
  // Bills
  { pattern: /versicherung|allianz|barmenia|vodafone|telefonica|swm|rundfunk|united-domains|fitx|miete|unterhalt|rechtsschutz|therapie|apotheke/i, category: 'Bills' },
];

function guessCategory(description: string): Category {
  for (const rule of CATEGORY_RULES) {
    if (rule.pattern.test(description)) return rule.category;
  }
  return 'Other';
}

export function importCSV(text: string): ImportedExpense[] {
  const rows = parseCSV(text);
  const expenses: ImportedExpense[] = [];

  for (const row of rows) {
    // Find amount column - try common variations
    const amountStr =
      row['Amount (EUR)'] ?? row['Amount'] ?? row['Betrag'] ?? '';
    const amount = parseFloat(amountStr.replace(',', '.'));

    // Skip income (positive amounts) and zero amounts
    if (isNaN(amount) || amount >= 0) continue;

    const absAmount = Math.abs(amount);

    // Find date
    const dateStr = row['Booking Date'] ?? row['Value Date'] ?? row['Date'] ?? '';
    if (!dateStr) continue;

    // Find description
    const description =
      row['Partner Name'] ?? row['Description'] ?? row['Verwendungszweck'] ?? 'Unknown';

    expenses.push({
      date: dateStr,
      description: description || 'Unknown',
      amount: Math.round(absAmount * 100) / 100,
      category: guessCategory(description + ' ' + (row['Payment Reference'] || '')),
      selected: true,
    });
  }

  return expenses;
}
