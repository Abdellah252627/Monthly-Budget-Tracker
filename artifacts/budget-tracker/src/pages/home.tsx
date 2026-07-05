import { useBudget } from '@/hooks/use-budget';
import { useState } from 'react';
import { 
  Trash2, 
  DollarSign, 
  PlusCircle, 
  Wallet, 
  CreditCard,
  PieChart,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function Home() {
  const {
    salary,
    setSalary,
    expenses,
    addExpense,
    removeExpense,
    totalExpenses,
    remaining,
    spentPercentage,
    spentPercentageClamped,
  } = useBudget();

  const [expenseName, setExpenseName] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  // Controlled display string for salary so the field stays editable mid-type
  const [salaryInput, setSalaryInput] = useState<string>(
    () => (salary > 0 ? String(salary) : '')
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  };

  /**
   * Strip any characters that are not Western Arabic digits (0-9) or a
   * single decimal point. This guards against OS/browser locale settings
   * that might otherwise inject Arabic-Indic or other numeral systems.
   */
  const toWesternNumeric = (raw: string): string => {
    // Normalise Unicode digit variants to ASCII 0-9
    const normalised = raw.replace(/[\u0660-\u0669]/g, (c) =>
      String(c.charCodeAt(0) - 0x0660)
    ).replace(/[\u06F0-\u06F9]/g, (c) =>
      String(c.charCodeAt(0) - 0x06F0)
    ).replace(/[\u0966-\u096F]/g, (c) =>
      String(c.charCodeAt(0) - 0x0966)
    );
    // Keep only digits and at most one decimal point
    const digitsAndDot = normalised.replace(/[^0-9.]/g, '');
    const firstDot = digitsAndDot.indexOf('.');
    if (firstDot === -1) return digitsAndDot;
    // Remove any extra dots after the first
    return digitsAndDot.slice(0, firstDot + 1) + digitsAndDot.slice(firstDot + 1).replace(/\./g, '');
  };

  /**
   * Further restrict to at most 2 decimal places (for amount field).
   */
  const toMaxTwoDecimals = (value: string): string => {
    const dot = value.indexOf('.');
    if (dot === -1) return value;
    return value.slice(0, dot + 3); // keep up to 2 chars after the dot
  };

  const handleSalaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = toWesternNumeric(e.target.value);
    setSalaryInput(cleaned);
    if (cleaned === '' || cleaned === '.') {
      setSalary(0);
      return;
    }
    const num = parseFloat(cleaned);
    if (!isNaN(num) && num >= 0) {
      setSalary(num);
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = toMaxTwoDecimals(toWesternNumeric(e.target.value));
    setExpenseAmount(cleaned);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseName.trim() || !expenseAmount) return;
    const amount = parseFloat(expenseAmount);
    if (isNaN(amount) || amount <= 0) return;
    addExpense(expenseName.trim(), Math.round(amount * 100) / 100);
    setExpenseName('');
    setExpenseAmount('');
  };

  // + button is disabled unless name is non-empty AND amount is a valid positive number
  const parsedAmount = parseFloat(expenseAmount);
  const isAddDisabled =
    !expenseName.trim() ||
    !expenseAmount ||
    isNaN(parsedAmount) ||
    parsedAmount <= 0;

  // Determine progress bar color based on raw percentage
  const getProgressColorClass = (percentage: number) => {
    if (salary === 0) return 'bg-gray-200';
    if (percentage >= 90) return 'bg-destructive';
    if (percentage >= 70) return 'bg-amber-600';
    return 'bg-primary';
  };

  const displayPercentage = salary > 0 ? Math.round(spentPercentage) : 0;
  const isOverBudget = spentPercentage > 100;

  return (
    <div className="min-h-[100dvh] bg-background text-foreground pb-24 md:pb-32 font-sans selection:bg-primary/20">
      <main className="max-w-xl mx-auto px-4 pt-12 md:pt-20 space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-2 mb-10">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm border border-gray-100 mb-4">
            <PieChart className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900" data-testid="text-app-title">
            Monthly Budget Tracker
          </h1>
          <p className="text-muted-foreground" data-testid="text-app-subtitle">
            Track your salary and expenses in seconds
          </p>
        </header>

        {/* Summary Card */}
        <Card className="border-gray-200/60 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="grid grid-cols-2 divide-x divide-gray-100">
              <div className="p-6 md:p-8 flex flex-col justify-center text-center space-y-1">
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Expenses</span>
                <span className="text-2xl md:text-3xl font-semibold tracking-tight text-gray-900" data-testid="text-total-expenses">
                  {formatCurrency(totalExpenses)}
                </span>
              </div>
              <div className="p-6 md:p-8 flex flex-col justify-center text-center space-y-1 bg-gray-50/50">
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Remaining</span>
                <span 
                  className={cn(
                    "text-2xl md:text-3xl font-semibold tracking-tight",
                    remaining < 0 ? "text-destructive" : remaining > 0 ? "text-primary" : "text-gray-900"
                  )}
                  data-testid="text-remaining-balance"
                >
                  {formatCurrency(remaining)}
                </span>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="px-6 md:px-8 pb-8 pt-4 border-t border-gray-100 bg-white">
              <div className="flex justify-between items-end mb-2">
                <Label className="text-xs font-medium text-muted-foreground">Budget Progress</Label>
                <span
                  className={cn("text-sm font-semibold", isOverBudget && "text-destructive")}
                  data-testid="text-spent-percentage"
                >
                  {isOverBudget
                    ? `Over budget by ${displayPercentage - 100}%`
                    : `Spent: ${displayPercentage}% of salary`}
                </span>
              </div>
              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full rounded-full transition-all duration-500 ease-out",
                    getProgressColorClass(spentPercentage)
                  )}
                  style={{ width: `${spentPercentageClamped}%` }}
                  data-testid="progress-bar-fill"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Income Card */}
        <Card className="border-gray-200/60 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Wallet className="w-5 h-5 text-muted-foreground" />
              Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="salary" className="text-sm font-medium">Monthly Salary</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-4 w-4 text-gray-400" />
                </div>
                <Input
                  id="salary"
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={salaryInput}
                  onChange={handleSalaryChange}
                  className="pl-9 text-lg h-12"
                  autoComplete="off"
                  data-testid="input-salary"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Expenses Card */}
        <Card className="border-gray-200/60 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-muted-foreground" />
              Expenses
            </CardTitle>
            <CardDescription>Add your monthly recurring costs or one-off purchases.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleAddExpense} className="flex gap-3 items-end">
              <div className="space-y-2 flex-1">
                <Label htmlFor="expenseName">Expense Name</Label>
                <Input
                  id="expenseName"
                  placeholder="e.g. Rent, Groceries"
                  value={expenseName}
                  onChange={(e) => setExpenseName(e.target.value)}
                  data-testid="input-expense-name"
                />
              </div>
              <div className="space-y-2 w-32">
                <Label htmlFor="expenseAmount">Amount</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                  </div>
                  <Input
                    id="expenseAmount"
                    type="text"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={expenseAmount}
                    onChange={handleAmountChange}
                    className="pl-7"
                    autoComplete="off"
                    data-testid="input-expense-amount"
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                size="icon" 
                className="shrink-0 rounded-full h-10 w-10 shadow-sm"
                disabled={isAddDisabled}
                data-testid="button-add-expense"
              >
                <PlusCircle className="h-5 w-5" />
                <span className="sr-only">Add Expense</span>
              </Button>
            </form>

            {expenses.length > 0 ? (
              <div className="space-y-2 pt-2">
                {expenses.map((expense) => (
                  <div 
                    key={expense.id} 
                    className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50/50 hover:bg-gray-50 transition-colors group"
                    data-testid={`row-expense-${expense.id}`}
                  >
                    <span className="font-medium text-gray-900" data-testid={`text-expense-name-${expense.id}`}>
                      {expense.name}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-600 font-medium" data-testid={`text-expense-amount-${expense.id}`}>
                        {formatCurrency(expense.amount)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeExpense(expense.id)}
                        className="h-8 w-8 text-gray-400 hover:text-destructive hover:bg-destructive/10"
                        data-testid={`button-delete-expense-${expense.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete {expense.name}</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed border-gray-100 rounded-lg"
                data-testid="text-expenses-empty-state"
              >
                No expenses added yet. Start by adding one above.
              </div>
            )}
          </CardContent>
        </Card>

      </main>

      {/* Footer Banner */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-gray-200/60 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
        <div className="max-w-xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="text-xs text-muted-foreground flex-1">
            Want to save your data permanently, track multiple income sources, savings goals, and yearly overview?
          </p>
          <a 
            href="#" 
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors shrink-0"
            data-testid="link-upgrade-banner"
          >
            Upgrade to Full Version
            <ArrowRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
