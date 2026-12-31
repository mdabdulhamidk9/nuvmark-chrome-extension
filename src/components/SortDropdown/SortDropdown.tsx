import { ArrowUpDown } from 'lucide-react';
import type { SortOption } from '../../types';

interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'custom', label: 'Custom Order' },
  { value: 'recent', label: 'Recently Added' },
  { value: 'updated', label: 'Recently Updated' },
  { value: 'alpha-asc', label: 'Alphabetical A–Z' },
  { value: 'alpha-desc', label: 'Alphabetical Z–A' },
  { value: 'most-visited', label: 'Most Visited' },
  { value: 'recently-visited', label: 'Recently Visited' },
];

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  return (
    <label className="inline-flex items-center gap-2 h-10 px-3 rounded-xl bg-white dark:bg-[#13201E] border border-[#DCE6E3] dark:border-[#243B36] text-[13px] font-medium text-[#334155] dark:text-[#CBD5E1] bookmarkly-search-shadow">
      <ArrowUpDown className="w-3.5 h-3.5 text-[#087F68] dark:text-[#34D399] shrink-0" />
      <span className="text-[#64748B] dark:text-[#92A8A3] hidden sm:inline whitespace-nowrap">Sort:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        aria-label="Sort bookmarks"
        className="bg-transparent font-semibold text-[#17212B] dark:text-[#F0F6F5] focus:outline-none pr-1 cursor-pointer"
      >
        {OPTIONS.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-white dark:bg-[#13201E] text-[#17212B] dark:text-[#F0F6F5]"
          >
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
