import React from 'react';
import type { AppSectionView } from '../data/courseData';

interface FooterProps {
  activeView: AppSectionView;
  onSelectView: (view: AppSectionView) => void;
}

export const Footer: React.FC<FooterProps> = ({ activeView, onSelectView }) => {
  const links: { id: AppSectionView; label: string }[] = [
    { id: 'studio', label: 'TypeScript SDK' },
    { id: 'self-healing', label: 'Self-Healing' },
    { id: 'browser-matrix', label: 'Trace Viewer' },
    { id: 'course', label: 'TS Course' },
  ];

  const handleLinkClick = (id: AppSectionView) => {
    onSelectView(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-low pb-24">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="font-headline text-title-md text-light-on-surface">TraceMind</span>
          <span aria-hidden="true" className="text-light-outline">
            ·
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            AI-augmented Playwright &amp; TypeScript runner
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-lg">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className={`font-label text-label-md whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                activeView === link.id
                  ? 'text-light-primary font-semibold'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
};
