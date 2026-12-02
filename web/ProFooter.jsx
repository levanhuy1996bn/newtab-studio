export const proInfoPages = [
  { path: '/pro/terms', label: 'Terms & Conditions' },
  { path: '/pro/privacy', label: 'Privacy Policy' },
  { path: '/pro/refund', label: 'Refund Policy' },
  { path: '/pro/contact', label: 'Contact' },
]

export function ProFooter({ currentPath }) {
  return <footer className="pro-width pro-footer">
    <nav aria-label="Policies and support">
      {proInfoPages.map(({ path, label }) => <a key={path} href={path}
        aria-current={currentPath === path ? 'page' : undefined}>{label}</a>)}
    </nav>
  </footer>
}
