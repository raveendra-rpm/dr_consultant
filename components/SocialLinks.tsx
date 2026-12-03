const profiles = [
  {
    label: 'Instagram',
    accessibleName: 'Dr. Divya Singh on Instagram',
    href: 'https://www.instagram.com/dr.divya.singh__/',
    icon: 'fa-instagram',
  },
  {
    label: 'LinkedIn',
    accessibleName: 'Find Dr. Divya Singh on LinkedIn',
    href: 'https://www.linkedin.com/search/results/people/?keywords=Dr.%20Divya%20Singh%20Varanasi',
    icon: 'fa-linkedin-in',
  },
];

export default function SocialLinks() {
  return (
    <div className="footer-socials">
      {profiles.map(({ label, accessibleName, href, icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={accessibleName}>
          <i className={`fab ${icon}`} aria-hidden="true" />
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}
