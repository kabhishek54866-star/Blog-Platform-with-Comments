/**
 * Pagination Component
 * 
 * Displays page navigation with active state and smooth hover effects.
 * Shows page numbers with prev/next buttons.
 */

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  // Generate page numbers to display
  function getPageNumbers() {
    const pages = [];
    const maxVisible = 5;
    
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    
    // Adjust start if we're near the end
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  return (
    <nav className="pagination" aria-label="Page navigation" id="pagination">
      {/* Previous button */}
      <button
        className="pagination__btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
      >
        ← Prev
      </button>

      {/* Page numbers */}
      <div className="pagination__pages">
        {getPageNumbers()[0] > 1 && (
          <>
            <button
              className="pagination__page"
              onClick={() => onPageChange(1)}
            >
              1
            </button>
            {getPageNumbers()[0] > 2 && (
              <span className="pagination__ellipsis">…</span>
            )}
          </>
        )}

        {getPageNumbers().map(page => (
          <button
            key={page}
            className={`pagination__page ${page === currentPage ? 'pagination__page--active' : ''}`}
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        ))}

        {getPageNumbers()[getPageNumbers().length - 1] < totalPages && (
          <>
            {getPageNumbers()[getPageNumbers().length - 1] < totalPages - 1 && (
              <span className="pagination__ellipsis">…</span>
            )}
            <button
              className="pagination__page"
              onClick={() => onPageChange(totalPages)}
            >
              {totalPages}
            </button>
          </>
        )}
      </div>

      {/* Next button */}
      <button
        className="pagination__btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
      >
        Next →
      </button>
    </nav>
  );
}
