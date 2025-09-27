import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { AccountSearch } from "@/components/accounts/AccountSearch";

export default function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Welcome to the Bank</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Customer Management</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">View existing customers or create a new one.</p>
            <Button asChild>
              <Link href="/customers">Go to Customers</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Account Management</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              Find a specific account by its ID to view details and
              transactions.
            </p>
            <AccountSearch />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
