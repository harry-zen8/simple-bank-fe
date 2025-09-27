import { getAccountsByCustomerId, getCustomerById } from "@/lib/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import { AccountClient } from "@/components/accounts/AccountClient";
import { notFound } from "next/navigation";

export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customerId = parseInt(id, 10); // Convert string to number

  try {
    const [customerRes, accountsRes] = await Promise.all([
      getCustomerById(customerId),
      getAccountsByCustomerId(customerId),
    ]);

    const customer = customerRes.data;
    const accounts = accountsRes.data;

    if (!customer) {
      notFound();
    }

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{customer.name}</CardTitle>
            <CardDescription>Customer ID: {customer.id} | Level: {customer.customerLevel}</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Email: {customer.email}</p>
            <p>Phone: {customer.phone}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bank Accounts</CardTitle>
            <CardDescription>
              A list of all accounts owned by this customer.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AccountClient data={accounts} customerId={customerId} />
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    console.error("[CUSTOMER_DETAILS_PAGE]", error);
    return (
      <Alert variant="destructive">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Failed to Fetch Customer Details</AlertTitle>
        <AlertDescription>
          Could not retrieve data for this customer. Please ensure the backend
          API is running and the customer ID is correct.
        </AlertDescription>
      </Alert>
    );
  }
} 