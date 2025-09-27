"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Account } from "@/types";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CreateAccountDialog } from "./CreateAccountDialog";

const columns: ColumnDef<Account>[] = [
  {
    accessorKey: "id",
    header: "Account ID",
  },
  {
    accessorKey: "accountType",
    header: "Type",
  },
  {
    accessorKey: "balance",
    header: "Balance",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("balance"));
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);
      return <div className="font-medium">{formatted}</div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const account = row.original;
      return (
        <Button asChild variant="ghost" size="icon">
          <Link href={`/accounts/${account.id}`}>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      );
    },
  },
];

interface AccountClientProps {
  data: Account[];
  customerId: number;
}

export function AccountClient({ data, customerId }: AccountClientProps) {
  const [accounts, setAccounts] = useState(data);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  const onAccountCreated = (newAccount: Account) => {
    setAccounts((prev) => [...prev, newAccount]);
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setCreateModalOpen(true)}>
          Open New Account
        </Button>
      </div>
      <DataTable columns={columns} data={accounts} />
      <CreateAccountDialog
        isOpen={isCreateModalOpen}
        onOpenChange={setCreateModalOpen}
        onAccountCreated={onAccountCreated}
        customerId={customerId}
      />
    </div>
  );
} 