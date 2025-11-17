'use client';
import { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { ContactMessage } from '@/lib/types';
import { collection, doc } from 'firebase/firestore';
import { format, parseISO } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  TableHead,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Trash2 } from 'lucide-react';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { summarizeFeedback } from '@/ai/flows/summarize-feedback';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ReviewsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const messagesQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'contactMessages') : null),
    [firestore]
  );
  const { data: messages, isLoading } = useCollection<ContactMessage>(messagesQuery);

  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  const sortedMessages = useMemo(() => {
    if (!messages) return [];
    return [...messages].sort(
      (a, b) => parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime()
    );
  }, [messages]);

  const handleView = (message: ContactMessage) => {
    setSelectedMessage(message);
setIsViewOpen(true);
  };

  const handleDelete = (message: ContactMessage) => {
    setSelectedMessage(message);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (selectedMessage && firestore) {
      deleteDocumentNonBlocking(doc(firestore, 'contactMessages', selectedMessage.id));
      toast({
        title: 'Message Deleted',
        description: 'The message has been successfully removed.',
      });
    }
    setIsDeleteConfirmOpen(false);
    setSelectedMessage(null);
  };
  
  const handleSummarize = async () => {
    if (!messages || messages.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Feedback',
        description: 'There are no messages to summarize.',
      });
      return;
    }

    setIsSummarizing(true);
    setSummary('');
    setIsSummaryOpen(true);

    try {
      const feedbackNotes = messages.map(m => `From: ${m.name} (${m.email})\nMessage: ${m.message}`).join('\n\n---\n\n');
      const result = await summarizeFeedback({ feedbackNotes });
      setSummary(result.summary);
    } catch (error) {
      console.error('Error summarizing feedback:', error);
      setSummary('Sorry, there was an error generating the summary.');
       toast({
        variant: 'destructive',
        title: 'Summarization Failed',
        description: 'Could not generate feedback summary.',
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Customer Reviews
        </h1>
         <Button onClick={handleSummarize} disabled={isLoading || !messages || messages.length === 0} className="bg-accent text-accent-foreground hover:bg-accent/90">
          Summarize Feedback
        </Button>
      </div>
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="font-headline">Inbox</CardTitle>
          <CardDescription>
            Messages and feedback submitted through your website's contact form.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Received</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    Loading messages...
                  </TableCell>
                </TableRow>
              ) : sortedMessages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    You have no messages yet.
                  </TableCell>
                </TableRow>
              ) : (
                sortedMessages.map((message) => (
                  <TableRow key={message.id} className="cursor-pointer" onClick={() => handleView(message)}>
                    <TableCell className="font-medium">{message.name}</TableCell>
                    <TableCell>{message.email}</TableCell>
                    <TableCell>
                      {format(parseISO(message.createdAt), 'PPP p')}
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleDelete(message); }}>
                         <Trash2 className="h-4 w-4 text-destructive" />
                       </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
       {selectedMessage && (
        <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-headline">Message from {selectedMessage.name}</DialogTitle>
              <DialogDescription>
                <div>
                  <span>Email: {selectedMessage.email}</span>
                  <br />
                  <span>Received: {format(parseISO(selectedMessage.createdAt), 'PPP p')}</span>
                </div>
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 whitespace-pre-wrap text-sm">
                {selectedMessage.message}
            </div>
          </DialogContent>
        </Dialog>
      )}

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this message.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
       <Dialog open={isSummaryOpen} onOpenChange={setIsSummaryOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-headline">Feedback Summary</DialogTitle>
            <DialogDescription>
              An AI-generated summary of all customer messages.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] my-4">
            {isSummarizing ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-5/6"></div>
              </div>
            ) : (
              <p className="text-sm whitespace-pre-wrap">{summary}</p>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
