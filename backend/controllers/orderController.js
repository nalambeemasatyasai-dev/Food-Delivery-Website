import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js"
import foodModel from "../models/foodModel.js";
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

const DELIVERY_FEE = 2;

const PROMO_RULES = {
    FIRST200: {
        firstOrderOnly: true,
        discountPercent: 20,
        maxDiscount: 200,
        description: "20% off (up to $200) on your first order",
    },
};

const evaluatePromoCode = async (rawCode, subtotal, userId) => {
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) {
        return { valid: true, code: "", discount: 0, message: "" };
    }

    const rule = PROMO_RULES[code];
    if (!rule) {
        return { valid: false, message: "Invalid promo code." };
    }
    if (subtotal <= 0) {
        return { valid: false, message: "Add items to your cart before applying a promo code." };
    }
    if (rule.firstOrderOnly) {
        const priorPaidOrders = await orderModel.countDocuments({ userId, payment: true });
        if (priorPaidOrders > 0) {
            return { valid: false, message: `Promo code ${code} is only valid on your first order.` };
        }
    }

    const percentAmount = Math.round(subtotal * (rule.discountPercent / 100) * 100) / 100;
    const discount = Math.min(percentAmount, rule.maxDiscount, subtotal);
    return {
        valid: true,
        code,
        discount,
        message: `${code} applied: ${rule.description}!`,
    };
};

// validate promo code for cart preview
const validatePromo = async (req, res) => {
    try {
        const subtotal = Number(req.body.subtotal || 0);
        const result = await evaluatePromoCode(req.body.code, subtotal, req.body.userId);
        if (!result.valid) {
            return res.json({ success: false, message: result.message });
        }
        return res.json({
            success: true,
            code: result.code,
            discount: result.discount,
            message: result.message,
        });
    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: "Error validating promo code." });
    }
};

// placing user order from frontend
const placeOrder = async (req,res) => {

    const frontend_url = (process.env.FRONTEND_URL || req.headers.origin || "http://localhost:5173").replace(/\/$/, "");

    try {
        const requestedItems = Array.isArray(req.body.items) ? req.body.items : [];
        if (requestedItems.length === 0) {
            return res.json({ success: false, message: "Your cart is empty." });
        }

        const itemIds = requestedItems.map((item) => item._id).filter(Boolean);
        const dbFoods = await foodModel.find({ _id: { $in: itemIds } }).lean();
        const foodMap = new Map(dbFoods.map((f) => [String(f._id), f]));

        const verifiedItems = [];
        let subtotal = 0;

        for (const item of requestedItems) {
            const qty = Number(item.quantity);
            const dbFood = foodMap.get(String(item._id));
            if (!dbFood || !Number.isInteger(qty) || qty <= 0) {
                return res.json({ success: false, message: "Invalid item in cart." });
            }
            subtotal += dbFood.price * qty;
            verifiedItems.push({
                _id: dbFood._id,
                name: dbFood.name,
                price: dbFood.price,
                quantity: qty,
            });
        }

        const promo = await evaluatePromoCode(req.body.promoCode, subtotal, req.body.userId);
        if (!promo.valid) {
            return res.json({ success: false, message: promo.message });
        }

        const finalAmount = Math.max(0, Math.round((subtotal + DELIVERY_FEE - promo.discount) * 100) / 100);

        const newOrder = new orderModel({
            userId: req.body.userId,
            items: verifiedItems,
            amount: finalAmount,
            address: req.body.address,
            promoCode: promo.code,
            discount: promo.discount,
        });
        await newOrder.save();

        const line_items = verifiedItems.map((item) => ({
            price_data: {
                currency: "ron",
                product_data: {
                    name: item.name,
                },
                unit_amount: Math.round(item.price * 100 * 80),
            },
            quantity: item.quantity,
        }));

        line_items.push({
            price_data: {
                currency: "ron",
                product_data: {
                    name: "Delivery Charges",
                },
                unit_amount: DELIVERY_FEE * 100 * 80,
            },
            quantity: 1,
        });

        let discounts = [];
        if (promo.discount > 0) {
            const coupon = await stripe.coupons.create({
                amount_off: Math.round(promo.discount * 100 * 80),
                currency: "ron",
                duration: "once",
                name: promo.code,
            });
            discounts = [{ coupon: coupon.id }];
        }

        let session;
        try {
            session = await stripe.checkout.sessions.create({
                line_items,
                mode: 'payment',
                ...(discounts.length > 0 ? { discounts } : {}),
                success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
                cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
            });
        } catch (stripeError) {
            await orderModel.findByIdAndDelete(newOrder._id);
            throw stripeError;
        }

        await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });
        res.json({ success: true, session_url: session.url });

    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

const verifyOrder = async (req,res) => {
    const {orderId,success} = req.body;
    try {
        if (success=="true") {
            await orderModel.findByIdAndUpdate(orderId,{payment:true});
            res.json({success:true,message:"Paid"})
        }
        else{
            await orderModel.findByIdAndDelete(orderId);
            res.json({success:false,message:"Not Paid"})
        }
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}


// user orders for frontend

const userOrders = async (req,res) => {
    try {
        const orders = await orderModel.find({userId:req.body.userId});
        res.json({success:true,data:orders})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

// Listing orders for admin panel
const listOrders = async (req,res) => {
    try {
        const orders = await orderModel.find({});
        res.json({success:true,data:orders})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}

// api for updating order status
const updateStatus = async (req,res) => {
    try {
        await orderModel.findByIdAndUpdate(req.body.orderId,{status:req.body.status});
        res.json({success:true,message:"Status Updated"})
    } catch (error) {
        console.log(error);
        res.json({success:false,message:"Error"})
    }
}


export {placeOrder,verifyOrder,userOrders,listOrders,updateStatus,validatePromo}