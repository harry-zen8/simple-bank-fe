import { CustomerClient } from "@/components/customers/CustomerClient";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CustomersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customers</CardTitle>
        <CardDescription>
          A list of all customers in the bank.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CustomerClient />
      </CardContent>
    </Card>
  );
} 