import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CategoryType, TransactionType } from "../../types";
import "../../styles/CategorySelect.scss";

interface CategorySelectProps {
  categories: CategoryType[];
  transactions?: TransactionType[];
  value: CategoryType | null;
  onChange: (category: CategoryType) => void;
  placeholder?: string;
  id?: string;
  onCreateNew?: () => void;
}

const isIncome = (category: CategoryType) => category.type === "Income";

function CategorySelect({
  categories,
  transactions = [],
  value,
  onChange,
  placeholder = "Choose a category",
  id,
  onCreateNew
}: CategorySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const baseId = useId();

  const usageById = useMemo(() => {
    const counts = new Map<string, number>();
    transactions.forEach((transaction) => {
      const categoryId = transaction.category?._id;
      if (categoryId) counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
    });
    return counts;
  }, [transactions]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return categories
      .filter((category) => category.name.toLowerCase().includes(term))
      .sort((a, b) => {
        const usageDiff =
          (usageById.get(b._id) ?? 0) - (usageById.get(a._id) ?? 0);
        if (usageDiff !== 0) return usageDiff;
        return a.name.localeCompare(b.name);
      });
  }, [categories, query, usageById]);

  const incomeCategories = filtered.filter(isIncome);
  const expenseCategories = filtered.filter(
    (category) => !isIncome(category)
  );
  const options = [...incomeCategories, ...expenseCategories];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => searchRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const selectCategory = (category: CategoryType) => {
    onChange(category);
    close();
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) =>
        options.length ? (index + 1) % options.length : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        options.length ? (index - 1 + options.length) % options.length : 0
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const category = options[activeIndex];
      if (category) selectCategory(category);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  const renderOption = (category: CategoryType, index: number) => {
    const income = isIncome(category);
    const selected = value?._id === category._id;
    const active = activeIndex === index;
    const usage = usageById.get(category._id) ?? 0;

    return (
      <li
        key={category._id}
        ref={(element) => {
          optionRefs.current[index] = element;
        }}
        id={`${baseId}-option-${index}`}
        role="option"
        aria-selected={selected}
        className={`category-select-option ${active ? "is-active" : ""} ${
          selected ? "is-selected" : ""
        }`}
        onMouseEnter={() => setActiveIndex(index)}
        onClick={() => selectCategory(category)}
      >
        <span
          className="category-select-option-dot"
          style={{ backgroundColor: category.color }}
        />
        <span className="category-select-option-name">{category.name}</span>
        {usage > 0 && <span className="category-select-count">{usage}</span>}
        <span
          className={`category-select-sign ${
            income ? "is-income" : "is-expense"
          }`}
          aria-hidden="true"
        >
          {income ? "+" : "−"}
        </span>
      </li>
    );
  };

  return (
    <div className="category-select" ref={containerRef}>
      <button
        type="button"
        id={id}
        className="category-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (open) {
            close();
          } else {
            setActiveIndex(0);
            setOpen(true);
          }
        }}
      >
        {value ? (
          <span className="category-select-value">
            <span
              className="category-select-dot"
              style={{ backgroundColor: value.color }}
            />
            <span className="category-select-name">{value.name}</span>
            <span
              className={`category-select-chip ${
                isIncome(value) ? "is-income" : "is-expense"
              }`}
            >
              {isIncome(value) ? "+ Income" : "− Expense"}
            </span>
          </span>
        ) : (
          <span className="category-select-placeholder">{placeholder}</span>
        )}
        <svg
          className="category-select-chevron"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="category-select-panel">
          <input
            ref={searchRef}
            type="text"
            className="category-select-search"
            placeholder="Search categories…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleSearchKeyDown}
            role="combobox"
            aria-expanded={open}
            aria-controls={`${baseId}-list`}
            aria-autocomplete="list"
            aria-activedescendant={
              options[activeIndex]
                ? `${baseId}-option-${activeIndex}`
                : undefined
            }
          />

          <ul
            className="category-select-list"
            id={`${baseId}-list`}
            role="listbox"
            aria-label="Categories"
          >
            {incomeCategories.length > 0 && (
              <li className="category-select-group" role="presentation">
                <span>Income</span>
                <span className="category-select-sign is-income" aria-hidden="true">
                  +
                </span>
              </li>
            )}
            {incomeCategories.map((category, index) =>
              renderOption(category, index)
            )}

            {expenseCategories.length > 0 && (
              <li className="category-select-group" role="presentation">
                <span>Expense</span>
                <span className="category-select-sign is-expense" aria-hidden="true">
                  −
                </span>
              </li>
            )}
            {expenseCategories.map((category, index) =>
              renderOption(category, incomeCategories.length + index)
            )}

            {options.length === 0 && (
              <li className="category-select-empty" role="presentation">
                {query
                  ? `No categories match “${query}”.`
                  : "No categories yet."}
              </li>
            )}
          </ul>

          {onCreateNew && (
            <button
              type="button"
              className="category-select-footer"
              onClick={() => {
                close();
                onCreateNew();
              }}
            >
              <span aria-hidden="true">+</span> New category
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default CategorySelect;
