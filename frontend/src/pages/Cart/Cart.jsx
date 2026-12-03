import React, { useContext, useState } from 'react'
import './Cart.css'
import { StoreContext } from '../../context/StoreContext'
import { useNavigate } from 'react-router-dom'
import CartTotals from '../../components/CartTotals/CartTotals'

const Cart = () => {

  const {
    cartItems,
    food_list,
    removeFromCart,
    url,
    promoCode,
    promoFeedback,
    applyPromoCode,
    removePromoCode
  } = useContext(StoreContext)

  const [promoInput, setPromoInput] = useState(promoCode || "");
  const navigate = useNavigate();

  const handlePromoSubmit = async (e) => {
    e.preventDefault();
    await applyPromoCode(promoInput);
  };

  return (
    <div className='cart'>
      <div className="cart-items">
        <div className="cart-items-title">
          <p>Items</p>
          <p>Title</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <br />
        <hr />
        {food_list.map((item) => {
          if (cartItems[item._id] > 0) {
            return (
              <div key={item._id}>
                <div className='cart-items-title cart-items-item'>
                  <img src={url+"/images/"+item.image} alt="" />
                  <p>{item.name}</p>
                  <p>${item.price}</p>
                  <p>{cartItems[item._id]}</p>
                  <p>${item.price * cartItems[item._id]}</p>
                  <p onClick={()=>removeFromCart(item._id)} className='cross'>x</p>
                </div>
                <hr />
              </div>
            )
          }
          return null;
        })}
      </div>
      <div className="cart-bottom">
        <CartTotals
          buttonText="PROCEED TO CHECKOUT"
          onButtonClick={() => navigate('/order')}
        />
        <div className="cart-promocode">
          <div>
            <p className='promocodep'>If you have a promo code, Enter it here</p>
            <form onSubmit={handlePromoSubmit} className='cart-promocode-input'>
                <input
                  type="text"
                  placeholder='Promo Code (e.g. FIRST200)'
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
                <button type='submit'>Submit</button>
            </form>
            {promoFeedback.message && (
              <p className={`cart-promocode-msg ${promoFeedback.type}`}>
                {promoFeedback.message}
              </p>
            )}
            {promoCode && (
              <button
                type='button'
                className='cart-promocode-remove'
                onClick={() => {
                  removePromoCode();
                  setPromoInput("");
                }}
              >
                Remove promo ({promoCode})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart