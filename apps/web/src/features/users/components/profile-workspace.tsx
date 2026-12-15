"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import type { RoleCode } from "@projectflow/shared";
import { Camera, FolderKanban, ListTodo, LockKeyhole, UserRound } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { StatusBadge } from "@/components/layout/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RoleBadge } from "@/features/roles/components/role-badge";
import {
  changeMyPassword,
  fetchMyProfile,
  fetchMyProjects,
  resolveAvatarUrl,
  updateMyProfile,
  uploadMyAvatar,
  type MyProject,
} from "@/features/users/profile-api";
import {
  changeProfilePasswordSchema,
  profileDetailsSchema,
  type ChangeProfilePasswordValues,
  type ProfileDetailsValues,
} from "@/features/users/profile-schemas";

const maxAvatarSize = 2 * 1024 * 1024;

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function ProfileWorkspace() {
  const [displayName, setDisplayName] = useState("Chargement...");
  const [email, setEmail] = useState<string | null>(null);
  const [roleCode, setRoleCode] = useState<RoleCode | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [projects, setProjects] = useState<MyProject[]>([]);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarPreviewUrl = useRef<string | null>(null);
  const [avatarMessage, setAvatarMessage] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const profileForm = useForm<ProfileDetailsValues>({
    resolver: zodResolver(profileDetailsSchema),
    defaultValues: { firstName: "", lastName: "" },
  });
  const passwordForm = useForm<ChangeProfilePasswordValues>({
    resolver: zodResolver(changeProfilePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchMyProfile(), fetchMyProjects()])
      .then(([profileResult, projectsResult]) => {
        if (!active) return;

        if (profileResult.status === "fulfilled") {
          const profile = profileResult.value;
          setDisplayName(`${profile.firstName} ${profile.lastName}`.trim());
          setEmail(profile.email);
          setRoleCode(profile.role.code);
          setAvatarPreview(resolveAvatarUrl(profile.avatarUrl));
          profileForm.reset({ firstName: profile.firstName, lastName: profile.lastName });
        } else {
          const message =
            profileResult.reason instanceof Error
              ? profileResult.reason.message
              : "Impossible de charger votre profil.";
          setDisplayName("Profil indisponible");
          setProfileMessage(message);
        }

        if (projectsResult.status === "fulfilled") {
          setProjects(projectsResult.value);
          setProjectsError(null);
        } else {
          setProjectsError(
            projectsResult.reason instanceof Error
              ? projectsResult.reason.message
              : "Impossible de charger vos projets.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
      if (avatarPreviewUrl.current) URL.revokeObjectURL(avatarPreviewUrl.current);
    };
  }, [profileForm]);

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!new Set(["image/jpeg", "image/png"]).has(file.type)) {
      setAvatarMessage("Choisissez une image au format JPG ou PNG.");
      event.target.value = "";
      return;
    }

    if (file.size > maxAvatarSize) {
      setAvatarMessage("La photo doit faire 2 Mo maximum.");
      event.target.value = "";
      return;
    }

    if (avatarPreviewUrl.current) URL.revokeObjectURL(avatarPreviewUrl.current);
    const nextPreviewUrl = URL.createObjectURL(file);
    avatarPreviewUrl.current = nextPreviewUrl;
    setAvatarPreview(nextPreviewUrl);
    setAvatarMessage("Envoi de la photo en cours...");
    setUploadingAvatar(true);

    try {
      const updated = await uploadMyAvatar(file);
      const serverUrl = resolveAvatarUrl(updated.avatarUrl);
      if (serverUrl) {
        if (avatarPreviewUrl.current) {
          URL.revokeObjectURL(avatarPreviewUrl.current);
          avatarPreviewUrl.current = null;
        }
        setAvatarPreview(serverUrl);
      }
      setAvatarMessage("Photo de profil mise à jour.");
      toast.success("Photo de profil mise à jour.");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Erreur lors de l’envoi de la photo.";
      setAvatarMessage(message);
      toast.error(message);
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  }

  async function saveProfile(values: ProfileDetailsValues) {
    setSavingProfile(true);
    setProfileMessage("");
    try {
      const updated = await updateMyProfile(values);
      setDisplayName(`${updated.firstName} ${updated.lastName}`.trim());
      profileForm.reset({ firstName: updated.firstName, lastName: updated.lastName });
      setProfileMessage("Profil mis à jour.");
      toast.success("Profil mis à jour.");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Impossible de mettre à jour le profil.";
      setProfileMessage(message);
      toast.error(message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function preparePasswordChange(values: ChangeProfilePasswordValues) {
    setSavingPassword(true);
    setPasswordMessage("");
    try {
      const result = await changeMyPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      setPasswordMessage(result.message);
      toast.success(result.message);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Impossible de modifier le mot de passe.";
      setPasswordMessage(message);
      toast.error(message);
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
      <div className="space-y-6">
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
                <UserRound aria-hidden="true" className="size-5" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>{displayName}</CardTitle>
                  {roleCode ? <RoleBadge role={roleCode} /> : null}
                </div>
                <CardDescription>{email ?? "Modifiez votre nom et choisissez une photo de profil."}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-5">
            <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center">
              <Avatar size="lg" className="size-16">
                {avatarPreview ? <AvatarImage src={avatarPreview} alt={`Photo de ${displayName}`} /> : null}
                <AvatarFallback>{initials(displayName) || "Y"}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1 space-y-2">
                <Label htmlFor="profile-avatar">Photo de profil</Label>
                <Input
                  id="profile-avatar"
                  type="file"
                  accept="image/jpeg,image/png"
                  disabled={uploadingAvatar || loadingProfile}
                  aria-describedby="profile-avatar-help profile-avatar-message"
                  onChange={handleAvatarChange}
                />
                <p id="profile-avatar-help" className="text-muted-foreground text-xs">
                  JPG ou PNG, 2 Mo maximum.
                </p>
                <p id="profile-avatar-message" role="status" aria-live="polite" className="text-sm">
                  {avatarMessage}
                </p>
              </div>
              <Camera aria-hidden="true" className="text-muted-foreground hidden size-5 sm:block" />
            </div>

            <form noValidate className="space-y-5" onSubmit={profileForm.handleSubmit(saveProfile)}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-first-name">Prénom</Label>
                  <Input
                    id="profile-first-name"
                    autoComplete="given-name"
                    aria-required="true"
                    aria-invalid={Boolean(profileForm.formState.errors.firstName)}
                    aria-describedby={profileForm.formState.errors.firstName ? "profile-first-name-error" : undefined}
                    {...profileForm.register("firstName")}
                  />
                  {profileForm.formState.errors.firstName ? (
                    <p id="profile-first-name-error" role="alert" className="text-destructive text-xs">
                      {profileForm.formState.errors.firstName.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-last-name">Nom</Label>
                  <Input
                    id="profile-last-name"
                    autoComplete="family-name"
                    aria-required="true"
                    aria-invalid={Boolean(profileForm.formState.errors.lastName)}
                    aria-describedby={profileForm.formState.errors.lastName ? "profile-last-name-error" : undefined}
                    {...profileForm.register("lastName")}
                  />
                  {profileForm.formState.errors.lastName ? (
                    <p id="profile-last-name-error" role="alert" className="text-destructive text-xs">
                      {profileForm.formState.errors.lastName.message}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p role="status" aria-live="polite" className="text-muted-foreground text-sm">
                  {profileMessage}
                </p>
                <Button type="submit" disabled={savingProfile || loadingProfile}>
                  {savingProfile ? "Enregistrement..." : "Enregistrer le profil"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
                <LockKeyhole aria-hidden="true" className="size-5" />
              </div>
              <div className="space-y-1">
                <CardTitle>Mot de passe</CardTitle>
                <CardDescription>Choisissez un nouveau mot de passe pour votre compte.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <form noValidate className="space-y-4" onSubmit={passwordForm.handleSubmit(preparePasswordChange)}>
              <div className="space-y-2">
                <Label htmlFor="current-password">Mot de passe actuel</Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  aria-required="true"
                  aria-invalid={Boolean(passwordForm.formState.errors.currentPassword)}
                  aria-describedby={
                    passwordForm.formState.errors.currentPassword ? "current-password-error" : undefined
                  }
                  {...passwordForm.register("currentPassword")}
                />
                {passwordForm.formState.errors.currentPassword ? (
                  <p id="current-password-error" role="alert" className="text-destructive text-xs">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="new-password">Nouveau mot de passe</Label>
                  <Input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    aria-required="true"
                    aria-invalid={Boolean(passwordForm.formState.errors.newPassword)}
                    aria-describedby={
                      passwordForm.formState.errors.newPassword ? "new-password-error" : "new-password-help"
                    }
                    {...passwordForm.register("newPassword")}
                  />
                  <p id="new-password-help" className="text-muted-foreground text-xs">
                    8 caractères minimum, une majuscule et un chiffre.
                  </p>
                  {passwordForm.formState.errors.newPassword ? (
                    <p id="new-password-error" role="alert" className="text-destructive text-xs">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirmer le nouveau mot de passe</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    aria-required="true"
                    aria-invalid={Boolean(passwordForm.formState.errors.confirmPassword)}
                    aria-describedby={
                      passwordForm.formState.errors.confirmPassword ? "confirm-password-error" : undefined
                    }
                    {...passwordForm.register("confirmPassword")}
                  />
                  {passwordForm.formState.errors.confirmPassword ? (
                    <p id="confirm-password-error" role="alert" className="text-destructive text-xs">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p role="status" aria-live="polite" className="text-muted-foreground text-sm">
                  {passwordMessage}
                </p>
                <Button type="submit" variant="outline" disabled={savingPassword || loadingProfile}>
                  {savingPassword ? "Mise à jour..." : "Mettre à jour le mot de passe"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
                <FolderKanban aria-hidden="true" className="size-5" />
              </div>
              <div className="space-y-1">
                <CardTitle>Mes projets</CardTitle>
                <CardDescription>Les projets dont vous êtes responsable ou membre.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            {loadingProfile ? (
              <p className="text-muted-foreground py-4 text-sm">Chargement de vos projets...</p>
            ) : projectsError ? (
              <p role="alert" className="text-destructive py-4 text-sm">
                {projectsError}
              </p>
            ) : projects.length === 0 ? (
              <div className="bg-muted/60 rounded-xl px-4 py-5 text-center">
                <p className="font-medium">Aucun projet associé pour le moment.</p>
                <p className="text-muted-foreground mt-1 text-sm">
                  Vos projets apparaîtront ici dès que vous serez Team Lead ou membre.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[24rem] text-left text-sm">
                  <thead className="text-muted-foreground border-b text-xs uppercase tracking-wide">
                    <tr>
                      <th scope="col" className="px-2 py-3 font-medium">
                        Projet
                      </th>
                      <th scope="col" className="px-2 py-3 font-medium">
                        Client
                      </th>
                      <th scope="col" className="px-2 py-3 font-medium">
                        Statut
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {projects.map((project) => (
                      <tr key={project.id}>
                        <td className="px-2 py-4 font-medium">{project.name}</td>
                        <td className="text-muted-foreground px-2 py-4">{project.client.name}</td>
                        <td className="px-2 py-4">
                          <StatusBadge status={project.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl">
                <ListTodo aria-hidden="true" className="size-5" />
              </div>
              <div className="space-y-1">
                <CardTitle>Mes tâches</CardTitle>
                <CardDescription>Suivez les tâches qui vous sont attribuées.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="bg-muted/60 rounded-xl px-4 py-5 text-center">
              <p className="font-medium">Aucune tâche à afficher pour le moment.</p>
              <p className="text-muted-foreground mt-1 text-sm">Disponible avec le module Tâches en Sprint 3.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
