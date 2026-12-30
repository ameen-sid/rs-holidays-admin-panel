import React from "react";

export function AdminPagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  itemLabel = "items",
  onPageChange,
}) {
  const safeTotalPages = Math.max(1, totalPages || 1);
  const safePage = Math.min(Math.max(1, currentPage || 1), safeTotalPages);
  const from = totalItems === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const to = Math.min(totalItems, safePage * itemsPerPage);

  const visiblePages = Array.from({ length: safeTotalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === safeTotalPages || Math.abs(p - safePage) <= 1
  );

  return (
    <div className="d-flex align-items-center justify-content-between p-3 border-top flex-wrap gap-2 bg-white rounded-bottom">
      <span className="text-muted small">
        Showing <strong>{from}</strong> to <strong>{to}</strong> of{" "}
        <strong>{totalItems}</strong> {itemLabel}
      </span>

      <div className="d-flex align-items-center gap-1">
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
        >
          Previous
        </button>

        {visiblePages.map((p, idx, arr) => {
          const prev = arr[idx - 1];
          const showEllipsis = prev && p - prev > 1;
          return (
            <React.Fragment key={p}>
              {showEllipsis && (
                <span className="px-1 text-muted small" aria-hidden="true">
                  …
                </span>
              )}
              <button
                type="button"
                className={`btn btn-sm ${
                  p === safePage ? "btn-danger text-white fw-semibold" : "btn-outline-secondary"
                }`}
                style={
                  p === safePage
                    ? { backgroundColor: "#e11d48", borderColor: "#e11d48" }
                    : undefined
                }
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            </React.Fragment>
          );
        })}

        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          disabled={safePage >= safeTotalPages}
          onClick={() => onPageChange(Math.min(safeTotalPages, safePage + 1))}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default AdminPagination;
