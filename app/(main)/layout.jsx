// Shared shell for all signed-in pages: clears the floating header.
export default function MainLayout({ children }) {
  return <div className="container pb-10 pt-24 md:pt-28">{children}</div>;
}
