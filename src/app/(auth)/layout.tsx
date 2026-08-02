export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center px-4 py-16 sm:px-6"
      tabIndex={-1}
    >
      {children}
    </main>
  );
}
