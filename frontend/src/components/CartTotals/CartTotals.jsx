import React, { useContext } from 'react'
import { StoreContext } from '../../context/StoreContext'

const formatAmount = (value) => {
  const num = Number(value || 0);
  return Number.isInteger(num) ? num : num.toFixed(2);
};

const CartTotals = ({ buttonText, buttonType = 'button', onButtonClick }) => {
  const { getTotalCartAmount, promoCode, getDiscountAmount, getFinalTotalAmount } = useContext(StoreContext);
  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const discount = getDiscountAmount();
  const total = getFinalTotalAmount();

  return (
    <div className="cart-total">
      <h2>Cart Totals</h2>
      <div>
        <div className="cart-total-details">
          <p>Subtotal</p>
          <p>${formatAmount(subtotal)}</p>
        </div>
        <hr />
        <div className="cart-total-details">
          <p>Delivery Fee</p>
          <p>${deliveryFee}</p>
        </div>
        {discount > 0 && (
          <>
            <hr />
            <div className="cart-total-details cart-discount-row">
              <p>Promo Discount ({promoCode})</p>
              <p>-${formatAmount(discount)}</p>
            </div>
          </>
        )}
        <hr />
        <div className="cart-total-details">
          <b>Total</b>
          <b>${formatAmount(total)}</b>
        </div>
      </div>
      <button type={buttonType} onClick={onButtonClick}>{buttonText}</button>
    </div>
  );
};

export default CartTotals
