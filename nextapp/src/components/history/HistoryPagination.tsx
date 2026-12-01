interface HistoryPaginationProps {
  page: number;
  totalPages: number;
  totalResults: number;
  pageSize: number;
  onPage: (page: number) => void;
}

/**
 * Pasek paginacji tabeli historii.
 * Pokazuje zakres rekordów i przyciski nawigacji stron.
 */
export const HistoryPagination = ({
  page, totalPages, totalResults, pageSize, onPage,
}: HistoryPaginationProps) => {
  const from = totalResults === 0 ? 0 : page * pageSize + 1;
  const to = Math.min((page + 1) * pageSize, totalResults);

  return (
    <div className="flex items-center justify-between mt-4">
      <p className="text-muted text-xs">
        {totalResults === 0
          ? 'Brak wyników'
          : `Wyniki ${from}–${to} z ${totalResults}`
        }
      </p>

      <div className="flex items-center gap-1">
        <PageBtn
          label="‹"
          disabled={page === 0}
          onClick={() => onPage(page - 1)}
        />

        {/* Numery stron — max 5 widocznych */}
        {Array.from({ length: totalPages }, (_, i) => i)
          .filter((i) => Math.abs(i - page) <= 2)
          .map((i) => (
            <PageBtn
              key={i}
              label={String(i + 1)}
              active={i === page}
              onClick={() => onPage(i)}
            />
          ))
        }

        <PageBtn
          label="›"
          disabled={page >= totalPages - 1}
          onClick={() => onPage(page + 1)}
        />
      </div>
    </div>
  );
};

interface PageBtnProps {
  label: string;
  disabled?: boolean;
  active?: boolean;
  onClick: () => void;
}

const PageBtn = ({ label, disabled, active, onClick }: PageBtnProps) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      w-8 h-8 rounded-lg text-xs font-medium transition-colors
      ${active ? 'bg-city-accent text-white' : ''}
      ${!active && !disabled ? 'text-secondary hover:text-white hover:bg-city-elevated' : ''}
      ${disabled ? 'text-muted cursor-not-allowed' : ''}
    `}
  >
    {label}
  </button>
);
