'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ClientContactItem,
  contactFormSchema,
  ContactFormValues,
} from '../schemas/contact.schema';

interface ContactFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: ClientContactItem | null;
  onSave: (values: ContactFormValues, contactId?: string) => Promise<void>;
}

export function ContactFormDialog({
  open,
  onOpenChange,
  initialData,
  onSave,
}: ContactFormDialogProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      jobTitle: '',
      email: '',
      phone: '',
      isPrimary: false,
    },
  });

  useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    reset(
      initialData
        ? {
            firstName: initialData.firstName,
            lastName: initialData.lastName,
            jobTitle: initialData.jobTitle ?? '',
            email: initialData.email,
            phone: initialData.phone ?? '',
            isPrimary: initialData.isPrimary,
          }
        : {
            firstName: '',
            lastName: '',
            jobTitle: '',
            email: '',
            phone: '',
            isPrimary: false,
          },
    );
  }, [open, initialData, reset]);

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitError(null);
    try {
      await onSave(values, initialData?.id);
      onOpenChange(false);
    } catch {
      setSubmitError(
        "Impossible d'enregistrer ce contact. Vérifiez que l'email n'est pas déjà utilisé.",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialData ? 'Modifier le contact' : 'Nouveau contact client'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="firstName">Prénom *</Label>
              <Input id="firstName" {...register('firstName')} />
              {errors.firstName && (
                <p className="text-xs text-destructive">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="lastName">Nom *</Label>
              <Input id="lastName" {...register('lastName')} />
              {errors.lastName && (
                <p className="text-xs text-destructive">
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="jobTitle">Poste / Fonction</Label>
            <Input
              id="jobTitle"
              placeholder="Ex: Directeur Général"
              {...register('jobTitle')}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" type="email" {...register('email')} />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="phone">Téléphone</Label>
            <Input
              id="phone"
              placeholder="+216 XX XXX XXX"
              {...register('phone')}
            />
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone.message}</p>
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-input"
              {...register('isPrimary')}
            />
            <span>Définir comme interlocuteur principal</span>
          </label>

          {submitError && (
            <p role="alert" className="text-sm text-destructive">
              {submitError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
