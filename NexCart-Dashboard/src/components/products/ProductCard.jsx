import { useState } from "react";
import { Link } from "react-router-dom";

import {
  formatProductPrice,
  getProductId,
  getProductImages,
  getProductLabel,
  getProductStock,
} from "../../utils/productHelpers";

import "./ProductCard.css";

function ProductCard({ product = {}, onDelete = () => {}, deleting = false }) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageDirection, setImageDirection] = useState("next");
  const [animationKey, setAnimationKey] = useState(0);

  const productId = getProductId(product);
  const images = getProductImages(product);
  const stock = getProductStock(product);

  const name = product.name || "Untitled Product";
  const category = getProductLabel(product.category);

  const subcategory =
    product.subcategory &&
    getProductLabel(product.subcategory) !== "Uncategorized"
      ? getProductLabel(product.subcategory)
      : "";

  const price = Number(product.price) || 0;
  const discountPrice = Number(product.discountPrice);

  const hasDiscount =
    Number.isFinite(discountPrice) &&
    discountPrice > 0 &&
    discountPrice < price;

  const displayPrice = hasDiscount ? discountPrice : price;

  const stockStatus =
    stock <= 0
      ? {
          label: "Out of stock",
          className: "bg-rose-500/10 text-rose-500",
          dot: "bg-rose-500",
        }
      : stock <= 5
        ? {
            label: "Low stock",
            className: "bg-amber-500/10 text-amber-500",
            dot: "bg-amber-500",
          }
        : {
            label: "In stock",
            className: "bg-emerald-500/10 text-emerald-500",
            dot: "bg-emerald-500",
          };

  const hasMultipleImages = images.length > 1;
  const activeImage = images[activeImageIndex];

  // Navigate between product images.
  const changeImage = (direction) => {
    if (!hasMultipleImages) return;

    setImageDirection(direction);
    setImageFailed(false);
    setAnimationKey((previous) => previous + 1);

    setActiveImageIndex((currentIndex) => {
      if (direction === "next") {
        return (currentIndex + 1) % images.length;
      }

      return (currentIndex - 1 + images.length) % images.length;
    });
  };

  // Navigate directly using the image indicators.
  const selectImage = (index) => {
    if (index === activeImageIndex) return;

    setImageDirection(index > activeImageIndex ? "next" : "prev");
    setImageFailed(false);
    setAnimationKey((previous) => previous + 1);
    setActiveImageIndex(index);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-(--nc-border-color) bg-(--nc-surface) shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-(--nc-primary)/40 hover:shadow-xl">
      {/* Product image carousel */}
      <div className="nc-product-gallery group/gallery relative aspect-[4/3] overflow-hidden bg-(--nc-hover-bg)">
        {/* Active product image */}
        {activeImage && !imageFailed ? (
          <img
            key={animationKey}
            src={activeImage}
            alt={`${name} - Image ${activeImageIndex + 1}`}
            loading="lazy"
            className={`nc-product-image nc-image-enter-${imageDirection}`}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-(--nc-text-secondary)">
            <i className="fa-regular fa-image text-4xl opacity-40" />
            <p className="mt-2 text-xs">Image unavailable</p>
          </div>
        )}

        {/* Image overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/5" />

        {/* Featured badge */}
        {product.featured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-950 shadow-lg">
            <i className="fa-solid fa-star" />
            Featured
          </span>
        )}

        {/* Discount badge */}
        {hasDiscount && (
          <span className="absolute right-3 top-3 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg">
            Sale
          </span>
        )}

        {/* Image counter */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
            {activeImageIndex + 1} / {images.length}
          </div>
        )}

        {/* Image navigation */}
        {hasMultipleImages && (
          <>
            {/* Previous image */}
            <button
              type="button"
              onClick={() => changeImage("prev")}
              aria-label="Previous product image"
              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white opacity-100 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-(--nc-primary) sm:opacity-0 sm:group-hover/gallery:opacity-100"
            >
              <i className="fa-solid fa-chevron-left text-xs" />
            </button>

            {/* Next image */}
            <button
              type="button"
              onClick={() => changeImage("next")}
              aria-label="Next product image"
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white opacity-100 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-(--nc-primary) sm:opacity-0 sm:group-hover/gallery:opacity-100"
            >
              <i className="fa-solid fa-chevron-right text-xs" />
            </button>
          </>
        )}

        {/* Animated image indicators */}
        {hasMultipleImages && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-2 backdrop-blur-md">
            {images.map((image, index) => (
              <button
                key={`${index}-${image}`}
                type="button"
                onClick={() => selectImage(index)}
                aria-label={`Show product image ${index + 1}`}
                aria-current={activeImageIndex === index ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all duration-500 ease-out ${
                  activeImageIndex === index
                    ? "w-6 bg-white shadow-[0_0_8px_rgba(255,255,255,0.7)]"
                    : "w-1.5 bg-white/50 hover:bg-white/90"
                }`}
              />
            ))}
          </div>
        )}

        {/* Quick edit action */}
        {productId && (
          <Link
            to={`/dashboard/products/${productId}/edit`}
            aria-label={`Edit ${name}`}
            className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/60 text-white opacity-100 backdrop-blur-md transition hover:bg-(--nc-primary) sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            <i className="fa-solid fa-pen text-sm" />
          </Link>
        )}
      </div>

      {/* Product details */}
      <div className="flex flex-1 flex-col p-4">
        {/* Category */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-(--nc-primary)/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-(--nc-primary)">
            {category}
          </span>

          {subcategory && (
            <span className="text-[10px] text-(--nc-text-secondary)">
              / {subcategory}
            </span>
          )}
        </div>

        {/* Product name */}
        <h3 className="line-clamp-2 min-h-12 text-base font-bold leading-6 text-(--nc-text-primary)">
          {name}
        </h3>

        {/* Product description */}
        <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-5 text-(--nc-text-secondary)">
          {product.shortDescription ||
            product.description ||
            "No product description available."}
        </p>

        {/* Price */}
        <div className="mt-4 flex items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-(--nc-text-secondary)">
              Price
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-xl font-extrabold text-(--nc-text-primary)">
                {formatProductPrice(displayPrice)}
              </span>

              {hasDiscount && (
                <span className="text-xs text-(--nc-text-secondary) line-through">
                  {formatProductPrice(price)}
                </span>
              )}
            </div>
          </div>

          {/* Rating */}
          {Number(product.averageRating ?? product.rating) > 0 && (
            <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
              <i className="fa-solid fa-star" />
              {Number(product.averageRating ?? product.rating).toFixed(1)}
            </div>
          )}
        </div>

        {/* Stock status */}
        <div className="mt-4 flex items-center justify-between border-t border-(--nc-border-color) pt-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold ${stockStatus.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${stockStatus.dot}`} />
            {stockStatus.label}
          </span>

          <span className="text-xs font-semibold text-(--nc-text-secondary)">
            {stock.toLocaleString("en-US")} units
          </span>
        </div>

        {/* Product actions */}
        <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
          {productId ? (
            <Link
              to={`/dashboard/products/${productId}/edit`}
              className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-(--nc-primary)/10 px-3 text-xs font-bold text-(--nc-primary) transition hover:bg-(--nc-primary) hover:text-white"
            >
              <i className="fa-solid fa-pen-to-square" />
              Edit Product
            </Link>
          ) : (
            <span className="flex min-h-10 items-center justify-center rounded-xl bg-(--nc-hover-bg) text-xs text-(--nc-text-secondary)">
              No product ID
            </span>
          )}

          <button
            type="button"
            disabled={!productId || deleting}
            onClick={() => onDelete(product)}
            aria-label={`Delete ${name}`}
            title="Delete product"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/20 text-rose-500 transition hover:bg-rose-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {deleting ? (
              <i className="fa-solid fa-circle-notch animate-spin" />
            ) : (
              <i className="fa-regular fa-trash-can" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
