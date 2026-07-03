import "./PremiumCard.css";

export default function PremiumCard({ premium, onSelect }) {
  if (!premium) return null;

  const {
    packageName,
    amount,
    durationDays,
    description,
    discount,
  } = premium;

  const hasDiscount = discount && discount.isActive;
  const discountPercent = hasDiscount ? Math.round(discount.discountPercent * 100) : 0;
  const finalPrice = hasDiscount ? amount * (1 - discount.discountPercent) : amount;

  return (
    <div className="premium-card">
      {hasDiscount && (
        <div className="premium-discount-badge">
          -{discountPercent}% OFF
        </div>
      )}

      <div className="premium-header">
        <h2>{packageName}</h2>
      </div>

      <div className="premium-price-section">
        {hasDiscount ? (
          <div className="price-container">
            <span className="original-price">
              {Number(amount).toLocaleString()} VNĐ
            </span>
            <span className="discounted-price font-bold">
              {Number(finalPrice).toLocaleString()} VNĐ
            </span>
          </div>
        ) : (
          <div className="premium-price font-bold">
            {Number(amount).toLocaleString()} VNĐ
          </div>
        )}
      </div>

      <div className="premium-duration">
        {durationDays} Days
      </div>

      <div className="premium-description">
        {description}
      </div>

      <button
        className="premium-btn"
        onClick={() => onSelect(premium)}
      >
        Buy Now
      </button>

    </div>
  );
}