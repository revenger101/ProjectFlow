"use client";

import { Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateMemberProfile } from "../api";
import { memberProfileSchema, type MemberProfileFormValues } from "../schemas";
import { MAX_WEEKLY_HOURS, SKILL_LEVELS, type MemberDto, type SkillDto } from "../types";

type Props = {
  /** Membre à modifier ; null = fenêtre fermée */
  member: MemberDto | null;
  skills: SkillDto[];
  onClose: () => void;
  onSaved: () => void;
};

export function MemberProfileDialog({ member, skills, onClose, onSaved }: Props) {
  if (!member) return null;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {/* key : le formulaire est recréé pour chaque membre */}
        <MemberProfileForm
          key={member.id}
          member={member}
          skills={skills}
          onClose={onClose}
          onSaved={onSaved}
        />
      </DialogContent>
    </Dialog>
  );
}

function MemberProfileForm({
  member,
  skills,
  onClose,
  onSaved,
}: Omit<Props, "member"> & { member: MemberDto }) {
  const form = useForm<MemberProfileFormValues>({
    resolver: zodResolver(memberProfileSchema) as unknown as Resolver<MemberProfileFormValues>,
    defaultValues: {
      pole: member.profile.pole ?? "",
      weeklyHours: member.profile.weeklyHours,
      bio: member.profile.bio ?? "",
      skills: member.profile.skills.map((s) => ({ skillId: s.skillId, level: s.level })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "skills" });
  const selected = useWatch({ control: form.control, name: "skills" });
  const selectedIds = (selected ?? []).map((s) => s.skillId);
  const allSkillsUsed = skills.length > 0 && selectedIds.length >= skills.length;

  async function onSubmit(values: MemberProfileFormValues) {
    try {
      await updateMemberProfile(member.id, {
        pole: values.pole,
        weeklyHours: values.weeklyHours,
        bio: values.bio,
        skills: values.skills,
      });
      toast.success("Profil enregistré");
      onClose();
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Une erreur est survenue");
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {member.firstName} {member.lastName}
        </DialogTitle>
        <DialogDescription>
          {member.email} · {member.role.label}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <div className="grid grid-cols-2 gap-3">
            <Controller
              name="pole"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="pole">Pôle</FieldLabel>
                  <Input
                    {...field}
                    id="pole"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="weeklyHours"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="weeklyHours">Heures disponibles / semaine</FieldLabel>
                  <Input
                    id="weeklyHours"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={MAX_WEEKLY_HOURS}
                    value={Number.isNaN(field.value) ? "" : field.value}
                    onChange={(e) =>
                      field.onChange(e.target.value === "" ? Number.NaN : Number(e.target.value))
                    }
                    onBlur={field.onBlur}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </div>

          <Controller
            name="bio"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="bio">Présentation</FieldLabel>
                <textarea
                  {...field}
                  id="bio"
                  rows={3}
                  aria-invalid={fieldState.invalid}
                  className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive min-h-20 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Compétences</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={allSkillsUsed || skills.length === 0}
                onClick={() => append({ skillId: "", level: 2 })}
              >
                <Plus className="size-4" />
                Ajouter
              </Button>
            </div>

            {fields.length === 0 && (
              <p className="text-muted-foreground text-sm">Aucune compétence renseignée.</p>
            )}

            {fields.map((row, index) => (
              <div key={row.id} className="grid grid-cols-[1fr_9rem_auto] items-start gap-2">
                <Controller
                  name={`skills.${index}.skillId`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger aria-label="Compétence" aria-invalid={fieldState.invalid}>
                          <SelectValue placeholder="Compétence" />
                        </SelectTrigger>
                        <SelectContent>
                          {skills.map((skill) => (
                            <SelectItem
                              key={skill.id}
                              value={skill.id}
                              disabled={selectedIds.includes(skill.id) && skill.id !== field.value}
                            >
                              {skill.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Controller
                  name={`skills.${index}.level`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <Select
                        value={String(field.value)}
                        onValueChange={(value) => field.onChange(Number(value))}
                      >
                        <SelectTrigger aria-label="Niveau" aria-invalid={fieldState.invalid}>
                          <SelectValue placeholder="Niveau" />
                        </SelectTrigger>
                        <SelectContent>
                          {SKILL_LEVELS.map((level) => (
                            <SelectItem key={level.value} value={String(level.value)}>
                              {level.value} – {level.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Retirer la compétence"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </FieldGroup>

        <DialogFooter className="mt-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            Enregistrer
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
