"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Transaction } from "@/types";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { applyMonthlyFees, getAccountTransactions } from "@/lib/api";
import { ProcessTransactionDialog } from "./ProcessTransactionDialog";

const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "type",
    header: "Type",
  },
  {
    accessorKey: "value",
    header: "Amount",
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("value"));
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);
      return <div className="font-medium">{formatted}</div>;
    },
  },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
        return new Date(row.getValue("date")).toLocaleString();
    }
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "fromAccount",
    header: "From",
  },
  {
    accessorKey: "toAccount",
    header: "To",
  },
];

interface TransactionClientProps {
  data: Transaction[];
  accountId: number;
}

export function TransactionClient({ data, accountId }: TransactionClientProps) {
  const [transactions, setTransactions] = useState(data);
  const [isProcessModalOpen, setProcessModalOpen] = useState(false);

  const handleApplyFees = async () => {
    try {
      const response = await applyMonthlyFees(accountId);
      toast.success(response.data);
      const updatedTransactions = await getAccountTransactions(accountId);
      setTransactions(updatedTransactions.data);
    } catch (error) {
      toast.error("Failed to apply monthly fees.");
      console.error(error);
    }
  };
  
  const onTransactionProcessed = () => {
    // Ideally, we should refresh data here. For now, just close the modal.
    // A full solution would involve re-fetching the account and transaction data.
    toast.success("Transaction processed! Data will refresh on next page load.");
  }

  return (
    <div>
      <div className="flex justify-end gap-2 mb-4">
        <Button variant="outline" onClick={handleApplyFees}>Apply Monthly Fees</Button>
        <Button onClick={() => setProcessModalOpen(true)}>Process Transaction</Button>
      </div>
      <DataTable columns={columns} data={transactions} />
      <ProcessTransactionDialog
        isOpen={isProcessModalOpen}
        onOpenChange={setProcessModalOpen}
        onTransactionProcessed={onTransactionProcessed}
        accountId={accountId}
      />
    </div>
  );
} 