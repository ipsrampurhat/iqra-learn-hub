import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { logActivity } from "@/lib/activity";
import { inr } from "@/lib/format";
import { PAYMENT_MODES, invoiceStatus, monthLabel } from "@/lib/fees";
import type { InvoiceRow } from "@/lib/queries";
import { useAuth } from "@/lib/auth";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: { id: string; full_name: string; student_code: string } | null;
  invoice: InvoiceRow | null;
  alreadyPaid: number;
};

export function CollectPaymentDialog({
  open,
  onOpenChange,
  student,
  invoice,
  alreadyPaid,
}: Props) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const outstanding = invoice ? Math.max(Number(invoice.total_amount) - alreadyPaid, 0) : 0;

  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState("cash");
  const [reference, setReference] = useState("");
  const [paidOn, setPaidOn] = useState(new Date().toISOString().slice(0, 10));
  const [remarks, setRemarks] = useState("");

  const collect = useMutation({
    mutationFn: async () => {
      if (!student || !invoice) throw new Error("Select a bill first");
      const value = Number(amount);
      if (!value || value <= 0) throw new Error("Enter the amount received");

      const { data: receiptNo, error: codeError } = await supabase.rpc("generate_receipt_no", {
        _year: new Date(paidOn).getFullYear(),
      });
      if (codeError) throw codeError;

      const { data: userRes } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("fee_payments")
        .insert({
          receipt_no: receiptNo as string,
          student_id: student.id,
          invoice_id: invoice.id,
          amount: value,
          mode,
          reference: reference.trim() || null,
          paid_on: paidOn,
          remarks: remarks.trim() || null,
          collected_by: userRes.user?.id ?? null,
          collected_by_name: profile?.full_name ?? null,
        })
        .select("id, receipt_no")
        .single();
      if (error) throw error;

      const status = invoiceStatus(invoice, alreadyPaid + value);
      await supabase.from("fee_invoices").update({ status }).eq("id", invoice.id);
      await logActivity({
        action: "fee_collected",
        entityType: "payment",
        entityId: data.id,
        entityLabel: `${inr(value)} from ${student.full_name} (${data.receipt_no})`,
      });
      return data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["fee_payments"] });
      void queryClient.invalidateQueries({ queryKey: ["fee_invoices"] });
      setAmount("");
      setReference("");
      setRemarks("");
      onOpenChange(false);
      toast.success(`Receipt ${data.receipt_no} created`);
      void navigate({ to: "/fees/$paymentId", params: { paymentId: data.id } });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Collect fee</DialogTitle>
          <DialogDescription>
            {student ? `${student.full_name} · ${student.student_code}` : ""}
            {invoice ? ` — ${monthLabel(invoice.period_month)}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="rounded-md border border-border bg-muted px-3 py-2 text-sm">
            <p className="flex justify-between">
              <span className="text-muted-foreground">Bill amount</span>
              <span className="num">{inr(invoice?.total_amount ?? 0)}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-muted-foreground">Already received</span>
              <span className="num">{inr(alreadyPaid)}</span>
            </p>
            <p className="mt-1 flex justify-between border-t border-border pt-1 font-medium">
              <span>Still due</span>
              <span className="num">{inr(outstanding)}</span>
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="amount">Amount received</Label>
            <div className="flex gap-2">
              <Input
                id="amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
              />
              <Button type="button" variant="outline" onClick={() => setAmount(String(outstanding))}>
                Full
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Payment mode</Label>
              <Select value={mode} onValueChange={setMode}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_MODES.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="paid_on">Date received</Label>
              <Input
                id="paid_on"
                type="date"
                value={paidOn}
                onChange={(e) => setPaidOn(e.target.value)}
              />
            </div>
          </div>

          {mode !== "cash" && (
            <div className="space-y-1.5">
              <Label htmlFor="reference">Reference number</Label>
              <Input
                id="reference"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="UPI / cheque / transaction number"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="remarks">Remarks</Label>
            <Textarea
              id="remarks"
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => collect.mutate()} disabled={collect.isPending}>
            {collect.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Save & print receipt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
