/** Layout of the public pages (login): centered card on a blue background. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="bg-sidebar flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
