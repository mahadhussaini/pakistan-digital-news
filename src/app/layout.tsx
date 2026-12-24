/**
 * Pass-through top layout. The real root layouts are src/app/[lang]/layout.tsx
 * (public site, language from the address) and src/app/admin/layout.tsx (admin
 * panel), which each render <html> with their own language and direction.
 *
 * Next.js needs this file for the "page not found" pages to work: without it,
 * notFound() shows a blank page instead of src/app/[lang]/not-found.tsx.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
