import React from 'react';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
  action?: React.ReactNode;
}

export function PageHeader({ title, description, breadcrumbs, action }: PageHeaderProps) {
  return (
    <div className="mb-8">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex mb-3" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1">
            {breadcrumbs.map((crumb, index) => (
              <li key={index} className="inline-flex items-center">
                {index > 0 && <ChevronRight className="w-4 h-4 mx-2 text-secondary-400" />}
                {crumb.href ? (
                  <Link
                    href={crumb.href}
                    className="text-sm font-medium text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-sm font-medium text-secondary-900">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900 tracking-tight">{title}</h1>
          {description && (
            <p className="mt-2 text-base text-secondary-600">{description}</p>
          )}
        </div>
        
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </div>
  );
}
