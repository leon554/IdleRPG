import { inputClass } from "./classes";

type SearchInputProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    autoFocus?: boolean;
};

export function SearchInput({ value, onChange, placeholder, autoFocus }: SearchInputProps) {
    return (
        <input
            type="search"
            className={`${inputClass} mb-3`}
            placeholder={placeholder}
            aria-label={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            autoFocus={autoFocus}
        />
    );
}
