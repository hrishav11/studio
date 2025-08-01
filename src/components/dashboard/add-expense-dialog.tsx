'use client';

import { useState } from 'react';
import type { Participant } from '@/types';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { PlusCircle } from 'lucide-react';

const formSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  totalAmount: z.coerce.number().positive('Amount must be positive.'),
  paidBy: z.string().min(1, 'A payer must be selected.'),
  participantIds: z.array(z.string()).min(1, 'At least one participant is required.'),
});

type FormValues = z.infer<typeof formSchema>;

interface AddExpenseDialogProps {
  participants: Participant[];
  onAddExpense: (expenseData: Omit<any, 'id' | 'date' | 'isSettled'>) => void;
}

export default function AddExpenseDialog({ participants, onAddExpense }: AddExpenseDialogProps) {
  const [open, setOpen] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      totalAmount: 0,
      paidBy: '',
      participantIds: [],
    },
  });

  function onSubmit(data: FormValues) {
    const { totalAmount, participantIds } = data;
    const numParticipants = participantIds.length;
    const baseAmount = Math.floor((totalAmount / numParticipants) * 100) / 100;
    const remainder = totalAmount - baseAmount * numParticipants;
    
    let remainderDistributed = 0;

    const splits = participantIds.map((id, index) => {
        let finalAmount = baseAmount;
        if (remainderDistributed < remainder) {
            const toAdd = 0.01;
            finalAmount += toAdd;
            remainderDistributed = parseFloat((remainderDistributed + toAdd).toPrecision(12));
        }
        return { participantId: id, amount: finalAmount };
    });

    onAddExpense({
        description: data.description,
        totalAmount: data.totalAmount,
        paidBy: data.paidBy,
        splits: splits,
    });
    
    form.reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Add a New Expense</DialogTitle>
          <DialogDescription>
            Enter the details of the expense and who was involved.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Dinner, movie tickets" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="totalAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="paidBy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Paid by</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select who paid" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {participants.map(p => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="participantIds"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel>Split amongst</FormLabel>
                    <FormDescription>Select who this expense is for.</FormDescription>
                  </div>
                  {participants.map(item => (
                    <FormField
                      key={item.id}
                      control={form.control}
                      name="participantIds"
                      render={({ field }) => (
                        <FormItem
                          key={item.id}
                          className="flex flex-row items-start space-x-3 space-y-0"
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(item.id)}
                              onCheckedChange={checked => {
                                return checked
                                  ? field.onChange([...(field.value || []), item.id])
                                  : field.onChange(
                                      field.value?.filter(
                                        value => value !== item.id
                                      )
                                    );
                              }}
                            />
                          </FormControl>
                          <FormLabel className="font-normal">{item.name}</FormLabel>
                        </FormItem>
                      )}
                    />
                  ))}
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">Add Expense</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
