'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  MoreHorizontal,
  PlusCircle,
  Trash2,
  Pencil,
  Pin,
} from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Service } from '@/lib/types';
import { collection, doc } from 'firebase/firestore';
import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function ServicesPage() {
  const firestore = useFirestore();
  const servicesCollection = useMemoFirebase(() => firestore ? collection(firestore, 'services'): null, [firestore]);
  const { data: services, isLoading } = useCollection<Service>(servicesCollection);
  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  
  const categories: Service['category'][] = ['Hair', 'Skin', 'Nails', 'Other'];

  const handleAddNew = () => {
    setSelectedService(null);
    setIsFormOpen(true);
  };

  const handleEdit = (service: Service) => {
    setSelectedService(service);
    setIsFormOpen(true);
  };

  const handleDelete = (service: Service) => {
    setSelectedService(service);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (selectedService && firestore) {
      const serviceRef = doc(firestore, 'services', selectedService.id);
      deleteDocumentNonBlocking(serviceRef);
      toast({
        title: 'Service Deleted',
        description: `"${selectedService.name}" has been removed.`,
      });
    }
    setIsDeleteConfirmOpen(false);
    setSelectedService(null);
  };
  
  const handleSave = (formData: Omit<Service, 'id'>) => {
    if (firestore) {
      if (selectedService) {
        // Update existing service
        const serviceRef = doc(firestore, 'services', selectedService.id);
        updateDocumentNonBlocking(serviceRef, formData);
        toast({
          title: 'Service Updated',
          description: 'The service details have been saved.',
        });
      } else {
        // Add new service
        addDocumentNonBlocking(collection(firestore, 'services'), {...formData, pinned: false});
        toast({
          title: 'Service Added',
          description: 'The new service has been added to your offerings.',
        });
      }
    }
    setIsFormOpen(false);
    setSelectedService(null);
  };

  const handlePinToggle = (service: Service) => {
    if (firestore) {
      const serviceRef = doc(firestore, 'services', service.id);
      updateDocumentNonBlocking(serviceRef, { pinned: !service.pinned });
      toast({
        title: service.pinned ? 'Service Unpinned' : 'Service Pinned',
        description: `"${service.name}" is ${service.pinned ? 'no longer' : 'now'} a featured service.`,
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Salon Services
        </h1>
        <Button onClick={handleAddNew} className="bg-accent text-accent-foreground hover:bg-accent/90">
          <PlusCircle className="mr-2 h-4 w-4" />
          New Service
        </Button>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="font-headline">Manage Services</CardTitle>
          <CardDescription>
            Update prices, durations, and categories for your offerings.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full whitespace-nowrap">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Duration (min)</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-center">Featured</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">
                      Loading services...
                    </TableCell>
                  </TableRow>
                )}
                {services?.map((service) => (
                  <TableRow key={service.id}>
                    <TableCell className="font-medium">{service.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{service.category}</Badge>
                    </TableCell>
                    <TableCell>{service.duration}</TableCell>
                    <TableCell className="text-right">
                      ₹{service.price.toFixed(2)}
                    </TableCell>
                     <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handlePinToggle(service)}
                      >
                        <Pin
                          className={cn(
                            'h-5 w-5 transition-colors',
                            service.pinned
                              ? 'fill-accent text-accent'
                              : 'text-muted-foreground hover:text-accent'
                          )}
                        />
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(service)}>
                            <Pencil className="mr-2 h-4 w-4" />
                            <span>Edit</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDelete(service)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            <span>Delete</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>
      
      {isFormOpen && (
        <ServiceFormDialog
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSave}
          service={selectedService}
          categories={categories}
        />
      )}

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the "{selectedService?.name}" service.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface ServiceFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: Omit<Service, 'id'>) => void;
  service: Service | null;
  categories: Service['category'][];
}

function ServiceFormDialog({ isOpen, onClose, onSave, service, categories }: ServiceFormDialogProps) {
  const [formData, setFormData] = useState({
    name: service?.name || '',
    category: service?.category || 'Other',
    price: service?.price || 0,
    duration: service?.duration || 30,
    description: service?.description || '',
    imageUrl: service?.imageUrl || '',
    pinned: service?.pinned || false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value, type } = e.target;
    setFormData(prev => ({ ...prev, [id]: type === 'number' ? parseFloat(value) : value }));
  };

  const handleCategoryChange = (value: Service['category']) => {
    setFormData(prev => ({...prev, category: value}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="font-headline">
              {service ? 'Edit Service' : 'Add New Service'}
            </DialogTitle>
            <DialogDescription>
              Fill in the details for the salon service.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh] overflow-y-auto pr-4">
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select onValueChange={handleCategoryChange} value={formData.category}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input id="price" type="number" value={formData.price} onChange={handleChange} required min="0" step="0.01" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="duration">Duration (min)</Label>
                  <Input id="duration" type="number" value={formData.duration} onChange={handleChange} required min="5" step="5" />
                </div>
              </div>
               <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" value={formData.description} onChange={handleChange} placeholder="Describe the service..."/>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input id="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://..."/>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">Save Service</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
