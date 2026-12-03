
import { Trash2, X, AlertTriangle } from "lucide-react";

function DeleteProductModal({
  product,
  onCancel,
  onConfirm,
  loading = false,
}) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-product-title"
        aria-describedby="delete-product-description"
        className="relative w-full max-w-md rounded-3xl border border-(--nc-border-color) bg-(--nc-surface) p-8 text-(--nc-text-primary) shadow-2xl"
      >

        {/* Close Button */}

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close"
          className="absolute right-5 top-5 text-(--nc-text-secondary) transition hover:text-(--nc-error) disabled:opacity-50"
        >
          <X size={24} />
        </button>

        {/* Delete Icon */}

        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-500">
          <Trash2 size={36} />
        </div>

        {/* Title */}

        <h2
          id="delete-product-title"
          className="text-center text-2xl font-bold"
        >
          Delete Product?
        </h2>

        <p
          id="delete-product-description"
          className="mt-3 text-center text-sm leading-6 text-(--nc-text-secondary)"
        >
          Are you sure you want to delete this product?
        </p>

        {/* Product Name */}

        <div className="mt-5 rounded-xl border border-(--nc-border-color) bg-(--nc-hover-bg) px-4 py-4 text-center font-semibold">
          {product.name || "Untitled Product"}
        </div>

        {/* Warning */}

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-red-500">
          <AlertTriangle size={15} />
          This action cannot be undone.
        </div>

        {/* Action Buttons */}

        <div className="mt-7 grid grid-cols-2 gap-3">

          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-[#BDD0DD] bg-(--nc-input-bg) px-4 py-3 text-sm font-semibold transition hover:bg-(--nc-hover-bg) disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <i className="fa-solid fa-circle-notch animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Product"
            )}
          </button>

        </div>
      </div>
    </div>
  );
}

export default DeleteProductModal;
