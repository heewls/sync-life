import { PRIORITY_OPTIONS } from "./Modal/useCreate";
import { PriorityFilterValue } from "../types";

interface PriorityFilterProps {
  value: PriorityFilterValue;
  onChange: (value: PriorityFilterValue) => void;
}

const PRIORITY_FILTER_VALUE = ["all", ...PRIORITY_OPTIONS];

export default function PriorityFilter({
  value,
  onChange,
}: PriorityFilterProps) {
  return (
    <select
      name="priority"
      value={value}
      onChange={(e) => onChange(e.target.value as PriorityFilterValue)}
    >
      {PRIORITY_FILTER_VALUE.map((option, idx) => (
        <option key={idx} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
