"use client";

import { useState, useEffect } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { processTransaction, getAccountById, getCustomerById } from "@/lib/api";
import { ApiErrorResponse } from "@/types";

const formSchema = z.object({
  type: z.enum(["DEPOSIT", "WITHDRAWAL", "TRANSFER", "INTERNATIONAL_TRANSFER"]),
  amount: z.coerce.number().positive(),
  from: z.coerce.number().optional(),
  to: z.coerce.number().optional(),
  note: z.string().optional(),
}).refine(data => {
    if (data.type === 'DEPOSIT') return !!data.to;
    if (data.type === 'WITHDRAWAL') return !!data.from;
    if (data.type === 'TRANSFER' || data.type === 'INTERNATIONAL_TRANSFER') return !!data.from && !!data.to;
    return false;
}, { message: "Please fill the required fields for the selected transaction type." });


interface ProcessTransactionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onTransactionProcessed: () => void;
  accountId: number;
}

export function ProcessTransactionDialog({
  isOpen,
  onOpenChange,
  onTransactionProcessed,
  accountId,
}: ProcessTransactionDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
    },
  });

  const transactionType = form.watch("type");
  const toAccountId = form.watch("to");
  
  // State for "To Account" customer name and error
  const [toAccountCustomerName, setToAccountCustomerName] = useState<string>("");
  const [toAccountError, setToAccountError] = useState<string>("");
  const [isLoadingCustomer, setIsLoadingCustomer] = useState<boolean>(false);
  const [toAccountInfo, setToAccountInfo] = useState<{ accountType: string; balance: number } | null>(null);

  // Fetch customer name when "To Account" ID changes
  useEffect(() => {
    const fetchToAccountCustomer = async () => {
      if (!toAccountId || toAccountId <= 0) {
        setToAccountCustomerName("");
        setToAccountError("");
        setToAccountInfo(null);
        setIsLoadingCustomer(false);
        return;
      }

      setIsLoadingCustomer(true);
      setToAccountError("");

      try {
        // Fetch account first
        const accountRes = await getAccountById(toAccountId);
        const account = accountRes.data;

        if (!account) {
          setToAccountCustomerName("");
          setToAccountError("Account not found");
          setToAccountInfo(null);
          setIsLoadingCustomer(false);
          return;
        }

        // Store account info for balance limit checking
        setToAccountInfo({
          accountType: account.accountType,
          balance: account.balance
        });

        // Fetch customer name
        const customerRes = await getCustomerById(account.custId);
        const customer = customerRes.data;
        
        setToAccountCustomerName(customer.name);
        setToAccountError("");
        setIsLoadingCustomer(false);
      } catch (error) {
        console.error("Failed to fetch account/customer:", error);
        setToAccountCustomerName("");
        setToAccountError("Account not found");
        setToAccountInfo(null);
        setIsLoadingCustomer(false);
      }
    };

    fetchToAccountCustomer();
  }, [toAccountId]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // Check if there's an error with the "To Account"
    if (toAccountError) {
      toast.error("Please fix the account error before submitting");
      return;
    }

    try {
      // Map form values to API payload format
      const payload = {
        from: values.from,
        to: values.to,
        amount: values.amount,
        type: values.type,
        details: values.note || undefined, // Map note to details
      };
      
      const response = await processTransaction(payload);
      if (response.success) {
        toast.success(response.message || "Transaction processed successfully!");
        onTransactionProcessed();
        onOpenChange(false);
        form.reset();
        // Clear the "To Account" state
        setToAccountCustomerName("");
        setToAccountError("");
        setToAccountInfo(null);
        setIsLoadingCustomer(false);
      }
    } catch (error) {
      console.error(error);
      
      if (error && typeof error === 'object' && 'success' in error && !error.success) {
        const apiError = error as ApiErrorResponse;
        
        // Show specific error messages based on error type
        switch (apiError.error) {
          case 'INSUFFICIENT_BALANCE':
            const shortfall = apiError.requiredAmount && apiError.availableAmount 
              ? (parseFloat(apiError.requiredAmount) - parseFloat(apiError.availableAmount)).toFixed(2)
              : '0.00';
            toast.error(
              `Not enough money: Account ${apiError.accountId} has $${apiError.availableAmount} but needs $${apiError.requiredAmount}${
                apiError.feeAmount && parseFloat(apiError.feeAmount) > 0 
                  ? ` (including $${apiError.feeAmount} fee)` 
                  : ''
              }. Need $${shortfall} more.`
            );
            break;
          case 'ACCOUNT_NOT_FOUND':
            toast.error(`Account not found: ${apiError.message}`);
            break;
          case 'INVALID_REQUEST':
            toast.error(`Invalid request: ${apiError.message}`);
            break;
          case 'TRANSACTION_LIMIT_EXCEEDED':
            toast.error(`Transaction limit: ${apiError.message}`);
            break;
          case 'BALANCE_LIMIT_EXCEEDED':
            toast.error(`${apiError.message} - Student accounts limit!`);
            break;
          default:
            toast.error(`Transaction failed: ${apiError.message}`);
        }
      } else {
        toast.error("Transaction failed. Please try again.");
      }
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Process Transaction</DialogTitle>
          <DialogDescription>
            Select a transaction type and enter the details.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a transaction type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="DEPOSIT">Deposit</SelectItem>
                      <SelectItem value="WITHDRAWAL">Withdrawal</SelectItem>
                      <SelectItem value="TRANSFER">Transfer</SelectItem>
                      <SelectItem value="INTERNATIONAL_TRANSFER">International Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {transactionType === "WITHDRAWAL" || transactionType === "TRANSFER" || transactionType === "INTERNATIONAL_TRANSFER" ? (
              <FormField
                control={form.control}
                name="from"
                defaultValue={accountId}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From Account</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            {transactionType === "DEPOSIT" || transactionType === "TRANSFER" || transactionType === "INTERNATIONAL_TRANSFER" ? (
              <FormField
                control={form.control}
                name="to"
                defaultValue={transactionType === 'DEPOSIT' ? accountId : undefined}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>To Account</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Enter destination account ID" {...field} />
                    </FormControl>
                    {isLoadingCustomer && (
                      <p className="text-sm text-blue-600 font-medium">
                        Loading customer info...
                      </p>
                    )}
                    {toAccountCustomerName && !isLoadingCustomer && (
                      <p className="text-sm text-green-600 font-medium">
                        Customer: {toAccountCustomerName}
                      </p>
                    )}
                    {toAccountInfo && toAccountInfo.accountType === 'STUDENT' && !isLoadingCustomer && (
                      <p className="text-sm text-orange-600 font-medium">
                        ⚠️ Student Account - Balance limit: $10,000
                      </p>
                    )}
                    {toAccountError && !isLoadingCustomer && (
                      <p className="text-sm text-red-600 font-medium">
                        {toAccountError}
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.00" {...field} />
                  </FormControl>
                  {toAccountInfo && toAccountInfo.accountType === 'STUDENT' && 
                   transactionType === 'DEPOSIT' && 
                   field.value && 
                   toAccountInfo.balance + field.value > 10000 && (
                    <p className="text-sm text-red-600 font-medium">
                      ⚠️ This deposit would exceed the $10,000 limit! (LSP Violation will occur)
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add a note for this transaction..." 
                      className="resize-none"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit">Submit Transaction</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
} 