import { Filter } from 'lucide-react';
import { cn } from '../../../lib/utils';

export interface SidebarCategory {
  id: string;
  name: string;
  icon?: string;
}

interface SidebarFiltersProps {
  categories: readonly SidebarCategory[];
  selected: readonly string[];
  onToggle: (categoryId: string) => void;
}

export default function SidebarFilters({ categories, selected, onToggle }: SidebarFiltersProps) {
  return (
    <div className="p-4 border-b shrink-0">
      <div className="flex items-center mb-2">
        <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
        <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
          Categories
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => {
          const active = selected.includes(category.id);
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(category.id)}
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors',
                active
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
              )}
            >
              <span aria-hidden>{category.icon}</span>
              {category.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
