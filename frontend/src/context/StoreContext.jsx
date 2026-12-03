import axios from "axios";
import { createContext, useEffect, useState } from "react";

export const StoreContext = createContext(null)

const StoreContextProvider = (props) => {

    const [cartItems, setCartItems] = useState({});
    const url = import.meta.env.VITE_SERVER_URL || "http://localhost:4000";
    const [token, setToken] = useState("")
    const [food_list, setFoodList] = useState([])
    const [promoCode, setPromoCode] = useState("")
    const [promoFeedback, setPromoFeedback] = useState({ type: "", message: "" })


    const addToCart = async (itemId) => {
        if (!cartItems[itemId]) {
            setCartItems((prev) => ({ ...prev, [itemId]: 1 }))
        }
        else {
            setCartItems((prev) => ({ ...prev, [itemId]: prev[itemId] + 1 }))
        }
        if (token) {
            await axios.post(url + "/api/cart/add", { itemId }, { headers: { token } })
        }
    }

    const removeFromCart = async (itemId) => {
        setCartItems((prev) => ({ ...prev, [itemId]: Math.max(0, (prev[itemId] || 0) - 1) }))
        if (token) {
            await axios.post(url + "/api/cart/remove", { itemId }, { headers: { token } })
        }
    }

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                let itemInfo = food_list.find((product) => product._id === item);
                if (itemInfo) {
                    totalAmount += itemInfo.price * cartItems[item];
                }
            }
        }
        return Math.round(totalAmount * 100) / 100;
    }

    const getDiscountAmount = () => {
        const subtotal = getTotalCartAmount();
        if (promoCode !== "FIRST200" || subtotal <= 0) {
            return 0;
        }
        const percentAmount = Math.round(subtotal * 0.20 * 100) / 100;
        return Math.min(percentAmount, 200, subtotal);
    }

    const getFinalTotalAmount = () => {
        const subtotal = getTotalCartAmount();
        if (subtotal === 0) {
            return 0;
        }
        return Math.max(0, Math.round((subtotal + 2 - getDiscountAmount()) * 100) / 100);
    }

    const applyPromoCode = async (rawCode) => {
        const code = String(rawCode || "").trim().toUpperCase();
        if (!code) {
            setPromoFeedback({ type: "error", message: "Please enter a promo code." });
            return false;
        }
        const subtotal = getTotalCartAmount();
        if (subtotal <= 0) {
            setPromoFeedback({ type: "error", message: "Add items to your cart first." });
            return false;
        }
        if (!token) {
            setPromoFeedback({ type: "error", message: "Please sign in first to apply promo code FIRST200." });
            return false;
        }
        try {
            const response = await axios.post(
                url + "/api/order/promo",
                { code, subtotal },
                { headers: { token } }
            );
            if (response.data.success) {
                setPromoCode(response.data.code);
                setPromoFeedback({ type: "success", message: response.data.message });
                return true;
            }
            setPromoCode("");
            setPromoFeedback({ type: "error", message: response.data.message || "Invalid promo code." });
            return false;
        } catch (error) {
            console.log(error);
            setPromoFeedback({ type: "error", message: "Could not verify promo code." });
            return false;
        }
    }

    const removePromoCode = () => {
        setPromoCode("");
        setPromoFeedback({ type: "", message: "" });
    }

    const fetchFoodList = async () => {
        try {
            const response = await axios.get(url + "/api/food/list");
            setFoodList(response.data.data || []);
        }
        catch (error) {
            console.log(error);
            setFoodList([]);
        }
    }

    const loadCartData = async (token) => {
        const response = await axios.post(url + "/api/cart/get", {}, { headers: { token } });
        setCartItems(response.data.cartData || {});
    }

    useEffect(() => {
        if (!token) {
            setPromoCode("");
            setPromoFeedback({ type: "", message: "" });
        }
    }, [token]);

    useEffect(() => {
        async function loadData() {
            await fetchFoodList();
            if (localStorage.getItem("token")) {
                setToken(localStorage.getItem("token"));
                await loadCartData(localStorage.getItem("token"));
            }
        }
        loadData();
    }, [])


    const contextValue = {
        food_list,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        promoCode,
        setPromoCode,
        promoFeedback,
        setPromoFeedback,
        applyPromoCode,
        removePromoCode,
        getDiscountAmount,
        getFinalTotalAmount,
        url,
        token,
        setToken
    }

    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    )
}

export default StoreContextProvider;
