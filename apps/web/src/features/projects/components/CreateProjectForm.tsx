"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  PROJECT_PRIORITIES,
  PROJECT_PRIORITY_LABELS,
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  type ClientDto,
} from "@projectflow/shared";
import { toast } from "sonner";
import { StatusBadge } from "@/components/layout/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "../../users/types";
import {
  createProject,
  fetchActiveClients,
  fetchActiveMembers,
  fetchTeamLeads,
} from "../api";
import { createProjectSchema, type CreateProjectFormValues } from "../schemas";

const TEXTAREA_CLASS =
  "flex min-h-24 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function CreateProjectForm() {
  const router = useRouter();
  const [clients, setClients] = useState<ClientDto[]>([]);
  const [teamLeads, setTeamLeads] = useState<User[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const form = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: "",
      clientId: "",
      teamLeadId: "",
      description: "",
      objectives: "",
      startDate: "",
      deadline: "",
      budget: "",
      priority: "MOYENNE",
      status: "PROPOSITION",
      technologiesText: "",
      gitUrl: "",
      memberIds: [],
    },
  });

  useEffect(() => {
    let active = true;
    async function loadOptions() {
      setLoadingOptions(true);
      setLoadError(null);
      try {
        const [activeClients, leadsPage, membersPage] = await Promise.all([
          fetchActiveClients(),
          fetchTeamLeads(),
          fetchActiveMembers(),
        ]);
        if (!active) return;
        setClients(activeClients.filter((client) => client.status === "ACTIF"));
        setTeamLeads(leadsPage.data);
        setMembers(membersPage.data);
      } catch (error) {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Impossible de charger les clients et utilisateurs.",
        );
      } finally {
        if (active) setLoadingOptions(false);
      }
    }
    void loadOptions();
    return () => {
      active = false;
    };
  }, []);

  const selectedStatus = useWatch({ control: form.control, name: "status" });
  const selectedMemberIds = useWatch({ control: form.control, name: "memberIds" });

  function toggleMember(userId: string) {
    const current = form.getValues("memberIds");
    const next = current.includes(userId)
      ? current.filter((id) => id !== userId)
      : [...current, userId];
    form.setValue("memberIds", next, { shouldDirty: true, shouldValidate: true });
  }

  async function onSubmit(values: CreateProjectFormValues) {
    const technologies = values.technologiesText
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    try {
      const created = await createProject({
        name: values.name.trim(),
        clientId: values.clientId,
        teamLeadId: values.teamLeadId,
        ...(values.description.trim() && { description: values.description.trim() }),
        ...(values.objectives.trim() && { objectives: values.objectives.trim() }),
        ...(values.startDate && { startDate: values.startDate }),
        ...(values.deadline && { deadline: values.deadline }),
        ...(values.budget.trim() !== "" && { budget: Number(values.budget.trim()) }),
        priority: values.priority,
        status: values.status,
        ...(technologies.length > 0 && { technologies }),
        ...(values.gitUrl.trim() && { gitUrl: values.gitUrl.trim() }),
        ...(values.memberIds.length > 0 && { memberIds: values.memberIds }),
      });

      toast.success("Projet créé avec succès");
      router.push(`/projects/${created.id}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erreur lors de la création du projet",
      );
    }
  }

  if (loadingOptions) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-80" />
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Informations du projet</CardTitle>
          <CardDescription>
            Renseignez les informations du projet (§11.2). Les clients archivés ou inactifs sont
            exclus de la sélection.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {loadError && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {loadError}
            </div>
          )}

          <FieldGroup>
            <div className="grid gap-5 md:grid-cols-2">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                    <FieldLabel htmlFor="project-name">Nom du projet *</FieldLabel>
                    <Input
                      id="project-name"
                      placeholder="Ex. Refonte portail SJE"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="clientId"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="project-client">Client actif *</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="project-client"
                        className="w-full"
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue placeholder="Sélectionner un client actif" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.length === 0 ? (
                          <div className="px-2 py-2 text-sm text-muted-foreground">
                            Aucun client actif disponible
                          </div>
                        ) : (
                          clients.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="teamLeadId"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="project-team-lead">Team Lead *</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="project-team-lead"
                        className="w-full"
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue placeholder="Sélectionner un Team Lead" />
                      </SelectTrigger>
                      <SelectContent>
                        {teamLeads.length === 0 ? (
                          <div className="px-2 py-2 text-sm text-muted-foreground">
                            Aucun Team Lead actif disponible
                          </div>
                        ) : (
                          teamLeads.map((lead) => (
                            <SelectItem key={lead.id} value={lead.id}>
                              {lead.firstName} {lead.lastName}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="status"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-center justify-between gap-2">
                      <FieldLabel htmlFor="project-status">Statut initial</FieldLabel>
                      <StatusBadge status={selectedStatus} />
                    </div>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="project-status"
                        className="w-full"
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PROJECT_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {PROJECT_STATUS_LABELS[status]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldDescription>« Proposition » par défaut (§11.3).</FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="priority"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="project-priority">Priorité</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id="project-priority"
                        className="w-full"
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PROJECT_PRIORITIES.map((priority) => (
                          <SelectItem key={priority} value={priority}>
                            {PROJECT_PRIORITY_LABELS[priority]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="startDate"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="project-start-date">Date de début</FieldLabel>
                    <Input
                      id="project-start-date"
                      type="date"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="deadline"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="project-deadline">Deadline</FieldLabel>
                    <Input
                      id="project-deadline"
                      type="date"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="budget"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="project-budget">Budget (DT)</FieldLabel>
                    <Input
                      id="project-budget"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="Ex. 4500"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="gitUrl"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="project-git-url">URL du dépôt Git</FieldLabel>
                    <Input
                      id="project-git-url"
                      type="url"
                      placeholder="https://github.com/org/repo"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="technologiesText"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                    <FieldLabel htmlFor="project-technologies">Technologies</FieldLabel>
                    <Input
                      id="project-technologies"
                      placeholder="Ex. Next.js, NestJS, PostgreSQL (séparées par des virgules)"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldDescription>
                      Séparez chaque technologie par une virgule.
                    </FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="description"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                    <FieldLabel htmlFor="project-description">Description</FieldLabel>
                    <textarea
                      id="project-description"
                      className={TEXTAREA_CLASS}
                      placeholder="Contexte et périmètre du projet..."
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="objectives"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                    <FieldLabel htmlFor="project-objectives">Objectifs</FieldLabel>
                    <textarea
                      id="project-objectives"
                      className={TEXTAREA_CLASS}
                      placeholder="Objectifs principaux et livrables attendus..."
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>

            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel>Membres de l&apos;équipe</FieldLabel>
                <Badge variant="secondary">
                  {selectedMemberIds.length} sélectionné{selectedMemberIds.length > 1 ? "s" : ""}
                </Badge>
              </div>
              <FieldDescription>
                Sélectionnez un ou plusieurs membres affectés au projet.
              </FieldDescription>
              {members.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucun utilisateur actif trouvé.</p>
              ) : (
                <div className="grid max-h-56 gap-2 overflow-y-auto rounded-lg border p-3 sm:grid-cols-2 lg:grid-cols-3">
                  {members.map((member) => {
                    const checked = selectedMemberIds.includes(member.id);
                    return (
                      <label
                        key={member.id}
                        className="flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-muted/50 has-checked:border-primary/40 has-checked:bg-primary/5"
                      >
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          checked={checked}
                          onChange={() => toggleMember(member.id)}
                        />
                        <span className="min-w-0 flex-1 truncate">
                          <span className="block truncate font-medium">
                            {member.firstName} {member.lastName}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {member.role.label}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.push("/projects")}>
            Annuler
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Création..." : "Créer le projet"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
