import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Lock } from 'lucide-react';
import { useSchoolData } from '../context/SchoolDataContext';
import { PublicTab } from '../types/school';
import { getPathForTab } from '../utils/routes';
import { pickText } from '../utils/schoolHelpers';
import { FormattedText } from './FormattedText';
import { SchoolCrest } from './SchoolCrest';
import { SocialPlatformIcon } from './SocialPlatformIcon';

interface FooterProps {
  onSelectTab: (tab: PublicTab) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab, onOpenAdmin }) => {
  const { data, language, strings } = useSchoolData();

  const footer = data.footer;
  const columns = footer?.columns ?? [];
  const socialLinks = (data.contact?.socialLinks ?? []).filter((link) => link.url?.trim());
  const descriptionText =
    pickText(footer?.description, language) || strings.footer.description;
  const copyrightText =
    pickText(footer?.copyrightText, language) || strings.footer.copyright;
  const adminLabelText =
    pickText(footer?.adminPortalLabel, language) || strings.footer.adminPortal;
  const showYear = footer?.showYearPrefix !== false;

  const columnsGridClass =
    columns.length <= 1
      ? 'grid-cols-1'
      : columns.length === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 pb-10 border-b border-stone-800">
          {/* School Identity & Brand Summary */}
          <div className={columns.length > 0 ? 'lg:col-span-5 space-y-4 min-w-0' : 'lg:col-span-12 space-y-4 min-w-0'}>
            <Link
              to={getPathForTab('home')}
              onClick={() => onSelectTab('home')}
              className="inline-flex items-center gap-3 group"
            >
              <SchoolCrest className="w-9 h-9 shrink-0 transition-transform duration-150 group-hover:scale-105" />
              <span className="font-display text-base sm:text-lg font-semibold text-white leading-snug group-hover:text-stone-200 transition-colors">
                {pickText(data.schoolName, language)}
              </span>
            </Link>
            {descriptionText && (
              <FormattedText
                text={descriptionText}
                className="space-y-2 text-sm text-stone-400 leading-relaxed max-w-md"
              />
            )}

            {footer?.showSocialLinks !== false && socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {socialLinks.map((link) => {
                  const labelText = pickText(link.label, language) || link.platform;
                  const isExternal = /^https?:\/\//i.test(link.url);
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      aria-label={labelText}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-900 border border-stone-800 text-stone-300 hover:text-white hover:border-stone-600 transition-colors"
                    >
                      <SocialPlatformIcon
                        platform={link.platform}
                        className="w-3.5 h-3.5 text-[var(--brand-accent)] shrink-0"
                      />
                      <span>{labelText}</span>
                      {isExternal && (
                        <ExternalLink className="w-3 h-3 opacity-60 shrink-0" aria-hidden="true" />
                      )}
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Dynamic Footer Columns */}
          {columns.length > 0 && (
            <div className={`lg:col-span-7 grid ${columnsGridClass} gap-8 sm:gap-10 min-w-0`}>
              {columns.map((col) => {
                const colTitle = pickText(col.title, language);
                const listLayout =
                  col.layout === 'two-col'
                    ? 'grid grid-cols-2 gap-x-5 sm:gap-x-6 gap-y-2.5 text-sm'
                    : 'space-y-3 text-sm leading-relaxed';

                return (
                  <div key={col.id} className="min-w-0">
                    {colTitle && (
                      <h3 className="text-xs uppercase tracking-widest font-semibold text-stone-400 mb-4">
                        {colTitle}
                      </h3>
                    )}
                    <ul className={listLayout}>
                      {col.links.map((item) => {
                        const labelText = pickText(item.label, language);
                        if (!labelText) return null;

                        if (item.linkType === 'tab' && item.tab) {
                          return (
                            <li key={item.id} className="min-w-0">
                              <Link
                                to={getPathForTab(item.tab)}
                                onClick={() => onSelectTab(item.tab!)}
                                className="hover:text-white transition-colors text-left leading-snug inline-block"
                              >
                                {labelText}
                              </Link>
                            </li>
                          );
                        }

                        if (item.linkType === 'url' && item.url?.trim()) {
                          const isExternal = /^https?:\/\//i.test(item.url);
                          return (
                            <li key={item.id} className="min-w-0">
                              <a
                                href={item.url}
                                target={isExternal ? '_blank' : undefined}
                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                className="inline-flex items-start gap-1.5 hover:text-white transition-colors text-stone-400 [overflow-wrap:anywhere]"
                              >
                                <span>{labelText}</span>
                                {isExternal && (
                                  <ExternalLink className="w-3 h-3 shrink-0 mt-1 opacity-70" aria-hidden="true" />
                                )}
                              </a>
                            </li>
                          );
                        }

                        return (
                          <li key={item.id} className="text-stone-400 leading-relaxed [overflow-wrap:anywhere]">
                            {labelText}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-8 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 text-center sm:text-left">
          <p className="leading-relaxed">
            {showYear ? `© ${new Date().getFullYear()} ` : ''}
            {copyrightText}
          </p>

          <Link
            to="/admin"
            onClick={(e) => {
              e.preventDefault();
              onOpenAdmin();
            }}
            className="inline-flex items-center gap-1.5 text-stone-400 hover:text-white transition-colors cursor-pointer py-1.5 px-2.5 rounded shrink-0"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{adminLabelText}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
