'use client';

import { useState, useRef } from 'react';
import type { Participant, Expense } from '@/types';
import { smartSplit, type SmartSplitOutput } from '@/ai/flows/smart-split';
import { useToast } from '@/hooks/use-toast';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles, Upload } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SmartSplitDialogProps {
  participants: Participant[];
  onAddExpenses: (expenses: Omit<Expense, 'id' | 'date' | 'isSettled'>[]) => void;
}

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function SmartSplitDialog({ participants, onAddExpenses }: SmartSplitDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [paidBy, setPaidBy] = useState<string>('');
  const [suggestion, setSuggestion] = useState<SmartSplitOutput | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const participantNameMap = new Map(participants.map(p => [p.name, p.id]));

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setReceiptFile(file);
      setSuggestion(null);
    }
  };

  const handleAnalyze = async () => {
    if (!receiptFile || !paidBy) {
      toast({
        variant: 'destructive',
        title: 'Missing information',
        description: 'Please select a receipt file and who paid.',
      });
      return;
    }

    setIsLoading(true);
    setSuggestion(null);

    try {
      const receiptDataUri = await fileToDataUri(receiptFile);
      const result = await smartSplit({
        receiptDataUri,
        participants: participants.map(p => p.name),
      });
      setSuggestion(result);
    } catch (error) {
      console.error('Smart Split failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the receipt. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSuggestedExpenses = () => {
    if (!suggestion || !paidBy) return;

    const newExpenses = suggestion.suggestedSplits.map(split => {
      const totalAmount = Object.values(split.suggestedSplit).reduce((sum, amount) => sum + amount, 0);
      const splits = Object.entries(split.suggestedSplit).map(([name, amount]) => ({
        participantId: participantNameMap.get(name) || '',
        amount,
      })).filter(s => s.participantId);

      return {
        description: split.item,
        totalAmount,
        paidBy,
        splits,
      };
    });

    onAddExpenses(newExpenses);
    resetState();
  };

  const resetState = () => {
    setReceiptFile(null);
    setSuggestion(null);
    setIsLoading(false);
    setPaidBy('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={open => { if (!open) resetState(); setOpen(open); }}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Sparkles className="mr-2 h-4 w-4 text-primary" />
          Smart Split
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Smart Split with AI</DialogTitle>
          <DialogDescription>
            Upload a receipt and let AI suggest how to split the bill.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="receipt-file">Receipt Image</Label>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                {receiptFile ? 'Change file' : 'Upload file'}
              </Button>
              <Input
                id="receipt-file"
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              {receiptFile && <p className="text-xs text-muted-foreground truncate">{receiptFile.name}</p>}
            </div>
            <div className="space-y-2">
              <Label>Paid by</Label>
              <Select onValueChange={setPaidBy} value={paidBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Select who paid" />
                </SelectTrigger>
                <SelectContent>
                  {participants.map(p => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Button onClick={handleAnalyze} disabled={isLoading || !receiptFile || !paidBy} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {isLoading ? 'Analyzing...' : 'Analyze Receipt'}
          </Button>

          {suggestion && (
            <div>
              <h4 className="font-medium mt-6 mb-2">Suggested Splits</h4>
              <ScrollArea className="h-[200px] rounded-md border p-2">
                <div className="space-y-2">
                {suggestion.suggestedSplits.map((item, index) => (
                  <Card key={index}>
                    <CardContent className="p-3">
                      <p className="font-semibold">{item.item}</p>
                      <p className="text-sm text-muted-foreground italic mb-2">"{item.reasoning}"</p>
                      <div className="text-sm space-y-1">
                        {Object.entries(item.suggestedSplit).map(([name, amount]) => (
                          <div key={name} className="flex justify-between">
                            <span>{name}</span>
                            <span className="font-mono">${amount.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={resetState}>Cancel</Button>
          <Button onClick={handleAddSuggestedExpenses} disabled={!suggestion}>Add Expenses</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
