import { useEffect, useState } from "react";

import { MaterialIcon } from "@/components/common/MaterialIcon";

interface SearchBarProps {
  query: string;
  /** Accessible name of the input. */
  label: string;
  placeholder: string;
  onQueryChange: (query: string) => void;
  onVoiceSearch: () => void;
}

export function SearchBar({
  query,
  label,
  placeholder,
  onQueryChange,
  onVoiceSearch,
}: SearchBarProps) {
  const [value, setValue] = useState(query);
  useEffect(() => setValue(query), [query]);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onQueryChange(value.trim());
      }}
      className="flex w-full items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 shadow-xs focus-within:border-primary"
    >
      <input
        type="search"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          onQueryChange(event.target.value);
        }}
        aria-label={label}
        placeholder={placeholder}
        className="min-w-0 flex-1 border-0 bg-transparent p-0 text-body-md text-foreground outline-hidden placeholder:text-outline"
      />
      <button
        type="button"
        onClick={onVoiceSearch}
        aria-label="Voice search"
        className="inline-flex items-center text-muted-foreground hover:text-foreground"
      >
        <MaterialIcon name="mic" className="text-[18px]" />
      </button>
      <span className="h-4 w-px bg-border" aria-hidden="true" />
      <button
        type="submit"
        aria-label="Submit search"
        className="inline-flex items-center text-muted-foreground hover:text-foreground"
      >
        <MaterialIcon name="search" className="text-[20px]" />
      </button>
    </form>
  );
}
