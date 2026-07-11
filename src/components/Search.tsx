interface SearchProps {
  value: string;
  onChange: (value: string) => void;
}

export default function Search({ value, onChange }: SearchProps) {
  return (
    <input
      type="text"
      placeholder="task title 검색"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="search-input"
    />
  );
}
