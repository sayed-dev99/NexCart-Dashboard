
import { Link } from "react-router-dom";

import {
  getProductId,
  getProductImage,
  getProductLabel,
  getProductStock,
  formatProductPrice,
} from "../../utils/productHelpers";

function ProductTable({
  products = [],
  onDelete,
  deletingId,
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-(--nc-border-color) bg-(--nc-surface) p-12 text-center">
        <i className="fa-solid fa-box-open text-4xl text-(--nc-primary)" />

        <h3 className="mt-4 text-lg font-bold">
          No products found
        </h3>

        <p className="mt-2 text-sm text-(--nc-text-secondary)">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm">

      <table className="w-full min-w-[850px] text-left text-sm">

        <thead className="bg-(--nc-hover-bg) text-(--nc-text-secondary)">
          <tr>
            {[
              "Product",
              "Category",
              "Brand",
              "Price",
              "Stock",
              "Status",
              "Actions",
            ].map((heading) => (
              <th
                key={heading}
                className="px-5 py-4 font-semibold"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {products.map((product, index) => {
            const id = getProductId(product);
            const image = getProductImage(product);
            const stock = getProductStock(product);

            const price = Number(product.price);
            const discount = Number(product.discountPrice);

            const hasDiscount =
              discount > 0 && discount < price;

            const deleting = deletingId === id;

            const status =
              stock <= 0
                ? "Out of stock"
                : stock <= 5
                  ? "Low stock"
                  : "In stock";

            const statusClass =
              stock <= 0
                ? "bg-rose-500/10 text-rose-500"
                : stock <= 5
                  ? "bg-amber-500/10 text-amber-500"
                  : "bg-emerald-500/10 text-emerald-500";

            return (
              <tr
                key={id || index}
                className="border-t border-(--nc-border-color) transition-colors hover:bg-(--nc-hover-bg)"
              >

                {/* Product Image and Name */}

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">

                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-(--nc-hover-bg)">
                      {image ? (
                        <img
                          src={image}
                          alt={product.name || "Product"}
                          className="h-full w-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.visibility =
                              "hidden";
                          }}
                        />
                      ) : (
                        <i className="fa-solid fa-image text-(--nc-text-secondary)" />
                      )}
                    </div>

                    <div>
                      <p className="font-semibold text-(--nc-text-primary)">
                        {product.name || "Untitled Product"}
                      </p>

                      <p className="mt-1 text-xs text-(--nc-text-secondary)">
                        {product.sku || "No SKU"}
                      </p>
                    </div>

                  </div>
                </td>

                {/* Category */}

                <td className="px-5 py-4">
                  {getProductLabel(product.category)}
                </td>

                {/* Brand */}

                <td className="px-5 py-4">
                  {product.brand
                    ? getProductLabel(product.brand)
                    : "—"}
                </td>

                {/* Price */}

                <td className="px-5 py-4">
                  <p className="font-bold">
                    {formatProductPrice(
                      hasDiscount ? discount : price
                    )}
                  </p>

                  {hasDiscount && (
                    <p className="text-xs line-through text-(--nc-text-secondary)">
                      {formatProductPrice(price)}
                    </p>
                  )}
                </td>

                {/* Stock */}

                <td className="px-5 py-4">
                  {stock} units
                </td>

                {/* Status */}

                <td className="px-5 py-4">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass}`}
                  >
                    {status}
                  </span>
                </td>

                {/* Actions */}

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">

                    {id && (
                      <Link
                        to={`/dashboard/products/${id}/edit`}
                        title="Edit product"
                        aria-label="Edit product"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-(--nc-primary)/10 text-(--nc-primary) transition hover:bg-(--nc-primary) hover:text-white"
                      >
                        <i className="fa-solid fa-pen" />
                      </Link>
                    )}

                    <button
                      type="button"
                      disabled={!id || Boolean(deletingId)}
                      onClick={() => onDelete(product)}
                      title="Delete product"
                      aria-label="Delete product"
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-500/20 text-rose-500 transition hover:bg-rose-500 hover:text-white disabled:opacity-50"
                    >
                      {deleting ? (
                        <i className="fa-solid fa-circle-notch animate-spin" />
                      ) : (
                        <i className="fa-regular fa-trash-can" />
                      )}
                    </button>

                  </div>
                </td>

              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
