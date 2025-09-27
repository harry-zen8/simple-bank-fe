"use client";

import { useState, useEffect } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Customer } from "@/types";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { CreateCustomerDialog } from "./CreateCustomerDialog";
import { getCustomers } from "@/lib/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const columns: ColumnDef<Customer>[] = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "phone",
    header: "Phone",
  },
  {
    accessorKey: "customerLevel",
    header: "Level",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const customer = row.original;
      // Only render the link if customer.id is valid
      if (!customer.id || customer.id === undefined || customer.id === null) {
        return <span className="text-gray-400">N/A</span>;
      }
      return (
        <Button asChild variant="ghost" size="icon">
          <Link href={`/customers/${customer.id}`}>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      );
    },
  },
];

export function CustomerClient() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const response = await getCustomers();
        console.log("[CUSTOMER_CLIENT] Raw response data:", response.data);
        // Filter out any customers with invalid IDs
        const validCustomers = response.data.filter(customer => 
          customer && customer.id !== undefined && customer.id !== null && !isNaN(customer.id)
        );
        console.log("[CUSTOMER_CLIENT] Valid customers:", validCustomers);
        setCustomers(validCustomers);
        setError(null);
      } catch (err) {
        console.error("[CUSTOMER_CLIENT]", err);
        setError("Failed to fetch customers");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const onCustomerCreated = (newCustomer: Customer) => {
    // Only add the customer if it has a valid ID
    if (newCustomer && newCustomer.id !== undefined && newCustomer.id !== null && !isNaN(newCustomer.id)) {
      setCustomers((prev) => [...prev, newCustomer]);
    }
  };

  if (loading) {
    return <div>Loading customers...</div>;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Failed to Fetch Customers</AlertTitle>
        <AlertDescription>
          Could not retrieve customer data from the server. Please ensure the
          backend API is running and accessible.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setCreateModalOpen(true)}>
          Create Customer
        </Button>
      </div>
      <DataTable columns={columns} data={customers} />
      <CreateCustomerDialog
        isOpen={isCreateModalOpen}
        onOpenChange={setCreateModalOpen}
        onCustomerCreated={onCustomerCreated}
      />
    </div>
  );
} 