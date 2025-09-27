import { getAccountById, getAccountTransactions, getCustomerById } from "@/lib/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TransactionClient } from "@/components/transactions/TransactionClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

export default async function AccountDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const { id } = await params;
    const accountId = parseInt(id, 10);

    // Fetch account data first
    const accountRes = await getAccountById(accountId);
    const account = accountRes.data;

    // Check if account exists before fetching transactions
    if (!account) {
      return (
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
        <AlertTitle>Account Not Found</AlertTitle>
        <AlertDescription>
          Account {accountId} does not exist. Please check the account number and try again.
        </AlertDescription>
        </Alert>
      );
    }

    // Fetch transactions for existing account
    const transactionsRes = await getAccountTransactions(accountId);
    const transactions = transactionsRes.data;

    // Fetch customer information
    let customer;
    try {
      const customerRes = await getCustomerById(account.custId);
      customer = customerRes.data;
    } catch (error) {
      console.error("Failed to fetch customer:", error);
      // Fallback customer object if fetch fails
      customer = { name: `Customer ${account.custId}` };
    }

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Account Details</CardTitle>
            <CardDescription>
              Account {account.id} - {customer.name}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div>
              <div className="font-semibold">Balance</div>
              <div>${account.balance.toFixed(2)}</div>
            </div>
            <div>
              <div className="font-semibold">Account Type</div>
              <div>{account.accountType}</div>
            </div>
            <div>
              <div className="font-semibold">Customer</div>
              <div>{customer.name}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>
              Recent transactions for this account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TransactionClient data={transactions} accountId={accountId} />
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    console.error("[ACCOUNT_DETAILS_PAGE]", error);
    return (
      <Alert variant="destructive">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Failed to Fetch Account Details</AlertTitle>
        <AlertDescription>
          Could not retrieve data for this account from the server. Please
          ensure the backend API is running and the account ID is correct.
        </AlertDescription>
      </Alert>
    );
  }
} 