/** Layout of the public pages (login): each page draws its own full-screen layout. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <div className="min-h-screen">{children}</div>;
}