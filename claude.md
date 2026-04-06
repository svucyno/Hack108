# FarmConnect – Farm-to-Home Marketplace

> A full-stack, real-time, voice-enabled, payment-integrated, logistics-powered marketplace connecting farmers directly to consumers.

---

## Overview

FarmConnect is a multi-role web application with four independent dashboards — **Farmer**, **Consumer**, and **Admin** — connected through real-time Socket.IO events. It includes a voice assistant with multi-language support, Razorpay payment integration, a smart logistics and delivery system, and a location-based intelligent pricing engine.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, React Router, Tailwind CSS |
| Backend | Node.js, Express |
| Real-Time | Socket.IO |
| Payments | Razorpay |
| Maps | Google Maps API |
| Speech | Web Speech API + SpeechSynthesis |
| Database | MongoDB (suggested) |

---

## 1. Dashboards

### 1.1 Farmer Dashboard (`/farmer`)

**Features**
- Add and manage products (with smart pricing panel)
- View, accept, or reject incoming orders
- Update delivery status
- View earnings and ratings/reviews
- View assigned vehicle type for pickup (e.g., "Pickup by Tractor")
- Receive pickup notifications from delivery partner

**Real-Time Events (Received)**
- `new_order` → alert farmer of incoming order
- `assign_delivery` → notify farmer that a delivery partner is assigned

**Real-Time Events (Emitted)**
- `order_accepted` → notify consumer and system
- `delivery_update` → push delivery status to consumer

---

### 1.2 Consumer Dashboard (`/consumer`)

**Features**
- Browse products with location-based pricing tags
- Place orders and proceed to checkout
- Pay via Razorpay (UPI / Card / Net Banking)
- Track delivery live on map (moving marker)
- View delivery partner details (name, phone, vehicle)
- Order status timeline: `Ordered → Assigned → Picked Up → Delivered`
- Add product reviews after delivery
- View order and payment history

**Real-Time Events (Received)**
- `order_accepted` → update order status
- `delivery_update` → show new delivery status
- `location_update` → update live map marker
- `assign_delivery` → show delivery partner info

**Real-Time Events (Emitted)**
- `new_order` → triggers on order placement

---

### 1.3 Admin Dashboard (`/admin`)

**Features**
- Verify farmer accounts
- Manage all users (block/unblock)
- Monitor all orders across the platform
- Handle complaints
- View price-difference analytics across locations
- Monitor all live deliveries and delivery partner activity

**Real-Time Events (Emitted)**
- `farmer_verified` → notify farmer of approval
- `user_blocked` → notify relevant user

---

## 2. Real-Time System (Socket.IO)

### Events Reference

| Event | Trigger | Direction |
|---|---|---|
| `new_order` | Consumer places order | Consumer → Farmer |
| `order_accepted` | Farmer accepts order | Farmer → Consumer |
| `delivery_update` | Farmer/Partner updates status | Partner → Consumer + Farmer |
| `assign_delivery` | System assigns partner | System → Farmer + Consumer |
| `location_update` | Partner shares GPS | Partner → Consumer |
| `farmer_verified` | Admin verifies farmer | Admin → Farmer |
| `user_blocked` | Admin blocks user | Admin → User |
| `order_status_update` | Partner updates delivery stage | Partner → All |

### Data Flow

```
Consumer places order       → emit new_order
Farmer accepts              → emit order_accepted
System assigns partner      → emit assign_delivery
Partner accepts & moves     → emit location_update (continuous)
Partner updates stage       → emit order_status_update
Admin verifies farmer       → emit farmer_verified
```

---

## 3. Voice Assistant

### Component

```jsx
<VoiceAssistant role="farmer" />   // in Farmer Dashboard
<VoiceAssistant role="consumer" /> // in Consumer Dashboard
<VoiceAssistant role="admin" />    // in Admin Dashboard
```

### UI
- Floating 🎤 mic button at bottom-left corner
- Pulse animation while listening
- Shows "Listening…" and recognized text
- Toast: `"Opening Orders…"` on command match
- Toast: `"Command not recognized"` on no match

### Implementation

```js
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.lang = "en-IN"; // supports Hindi, Telugu, English
```

Use `useNavigate()` from React Router to navigate on match.  
Normalize input: remove filler words (`open`, `show`, `go to`, `navigate`).  
Match using `includes()` or a keyword-map object.  
Optionally speak response via `SpeechSynthesis`.

### Command Map

**Farmer Dashboard**

| Command (EN / TE / HI) | Route |
|---|---|
| "Add product" / "పంట జోడించు" / "उत्पाद जोड़ो" | `/farmer/add-product` |
| "Show products" / "పంటలు" / "उत्पाद" | `/farmer/products` |
| "Show orders" / "ఆర్డర్" / "ऑर्डर" | `/farmer/orders` |
| "Check earnings" / "ఆదాయం" / "कमाई" | `/farmer/analytics` |
| "View reviews" / "సమీక్షలు" / "समीक्षा" | `/farmer/reviews` |

**Consumer Dashboard**

| Command (EN / TE / HI) | Route |
|---|---|
| "Show vegetables" / "కూరగాయలు" / "सब्जी" | `/consumer/products` |
| "Open cart" / "కార్ట్" / "कार्ट" | `/consumer/cart` |
| "Track orders" / "ఆర్డర్" / "ऑर्डर" | `/consumer/orders` |
| "Subscriptions" | `/consumer/subscription` |

**Admin Dashboard**

| Command (EN / TE / HI) | Route |
|---|---|
| "Show users" / "వినియోగదారులు" / "उपयोगकर्ता" | `/admin/users` |
| "Verify farmers" / "ధృవీకరణ" / "सत्यापन" | `/admin/verify` |
| "View analytics" | `/admin/analytics` |
| "Check complaints" | `/admin/complaints` |

---

## 4. Razorpay Payment Integration

### Payment Flow

```
1. Consumer clicks "Pay Now"
2. Frontend calls POST /create-order (backend)
3. Backend creates Razorpay order → returns { orderId, amount, currency }
4. Frontend opens Razorpay popup
5. User pays (UPI / Card / Net Banking)
6. On success → frontend calls POST /verify-payment
7. Backend verifies HMAC signature using crypto
8. Order status updated to "Paid"
9. Consumer redirected to success page
```

### Backend APIs

**POST /create-order**
```js
// Input: { amount } (in rupees)
// Convert: amount * 100 (paise)
// Returns: { id, amount, currency }
```

**POST /verify-payment**
```js
// Input: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Verify: HMAC-SHA256(order_id + "|" + payment_id, key_secret)
// If valid → update order status = "Paid"
// Else → return 400 failure
```

### Frontend Setup

Add to `index.html`:
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

Razorpay options object must include:
- `key`, `amount`, `currency`
- `name: "FarmConnect"`, `description: "Farm Product Purchase"`
- `handler` function → calls `/verify-payment` on success

### Order Status States

| Stage | Status |
|---|---|
| Order placed | `Pending` |
| Payment successful | `Paid` |
| Delivery complete | `Completed` |

### Test Credentials

| Method | Details |
|---|---|
| Test UPI | `success@razorpay` |
| Test Card | `4111 1111 1111 1111`, any future expiry, CVV `123` |

---

## 5. Logistics & Delivery System

### Delivery Partner Role

A new user role: **Delivery Partner** with its own dashboard.

**Delivery Partner Dashboard Features**
- Register/login with vehicle type: `Bike / Auto / Tractor / Lorry`
- View assigned orders
- Accept or reject delivery
- Update delivery status: `Assigned → Picked Up → Out for Delivery → Delivered`
- Share live GPS location continuously via `navigator.geolocation.watchPosition()`

---

### Smart Vehicle Assignment

Automatically assigned based on total order weight:

| Weight | Vehicle |
|---|---|
| 0 – 50 kg | Bike |
| 50 – 200 kg | Auto |
| 200 – 1000 kg | Tractor |
| 1000+ kg | Lorry |

**Assignment Logic**
1. Calculate total weight of order
2. Determine required vehicle type
3. Find nearest available delivery partner with matching vehicle
4. Assign and emit `assign_delivery`

---

### Order Model Fields (Extended)

```js
{
  totalWeight,
  vehicleType,
  deliveryPartnerId,
  deliveryStatus,
  liveLocation: { lat, lng },
  paymentStatus,
  location,
  marketPrice,
  farmerPrice,
  finalPrice
}
```

---

### Live Tracking (Consumer View)

- Google Maps with three markers: Farmer, Consumer, Delivery Partner
- Moving marker updates in real-time via `location_update` socket event
- Optional: draw route polyline between points
- ETA calculation based on distance and vehicle speed

**Demo Mode:** Simulate movement using `setInterval()` for hackathon presentation.

---

### Delivery Real-Time Flow

```
1. Consumer places order         → emit new_order
2. System assigns vehicle/partner → emit assign_delivery
3. Partner accepts               → emit order_status_update (Assigned)
4. Partner picks up              → emit order_status_update (Picked Up)
5. Partner moves                 → emit location_update (continuous)
6. Partner delivers              → emit order_status_update (Delivered)
```

---

## 6. Location-Based Smart Pricing Engine

### Flow

```
1. Farmer opens Add Product page
2. System detects location (GPS or saved city e.g., "Tirupati")
3. Calls POST /get-local-price with { crop, location }
4. Backend returns { marketPrice, suggestedPrice }
5. Smart Pricing panel displayed
6. Farmer selects or adjusts price
7. Consumer sees location-tagged pricing on product page
```

---

### Smart Pricing Panel (Farmer View)

```
📍 Location:             Tirupati
📊 Nearby Market Price:  ₹20/kg
🧑‍🌾 Your Price:          ₹18/kg
🤖 Suggested Price:      ₹19/kg

[ Use Suggested Price ]
```

**Formula:**
```
Suggested Price = (Market Price + Farmer Price) / 2
```

---

### Backend API

**POST /get-local-price**

```js
// Input: { crop: "tomato", location: "tirupati" }
// Lookup from local dataset or external Agmarknet API
// Returns: { marketPrice, suggestedPrice }
```

**Example dataset:**
```json
{
  "tirupati": { "tomato": 20, "onion": 25, "potato": 15 },
  "nellore":  { "tomato": 18, "onion": 22, "potato": 13 },
  "guntur":   { "tomato": 22, "onion": 28, "potato": 16 }
}
```

---

### Consumer Product Page

Shows:
- Farmer Price
- Nearby Market Price
- Tag: `"Price based on Tirupati market"`

Builds trust and pricing transparency.

---

### Admin Price Analytics

- Compare market vs. farmer prices across locations
- View price trends over time
- Optional: AI-based future price prediction

---

## 7. UI Requirements

| Element | Behavior |
|---|---|
| Notification Bell 🔔 | Shows real-time alert count per dashboard |
| Toast Messages | Appear on every socket event (order, payment, delivery) |
| Mic Button 🎤 | Floating bottom-left, pulse animation while active |
| Pay Now Button | Triggers Razorpay popup, shows loading state |
| Live Map | Moving delivery marker, status progress bar |
| Smart Pricing Panel | Visible on Add Product page when crop + location entered |
| Status Timeline | `Ordered → Assigned → Picked Up → Delivered` |

---

## 8. Security

- Always verify Razorpay payment signature on the **backend**, never trust frontend alone
- Role-based access: only assigned users can view delivery tracking
- Validate user roles on all protected routes

---

## 9. Hackathon Demo Flow

```
1. Admin verifies a farmer             → farmer_verified toast appears in Farmer dashboard
2. Farmer adds a product               → smart pricing panel auto-fills mandi price
3. Consumer browses and places order   → new_order event fires in Farmer dashboard
4. Farmer accepts order                → order_accepted toast in Consumer dashboard
5. System assigns delivery partner     → vehicle type shown to Farmer, partner info to Consumer
6. Consumer pays via Razorpay          → order status updates to "Paid"
7. Delivery partner moves              → live map updates in real-time on Consumer dashboard
8. Consumer says "Track orders" (mic)  → voice assistant navigates to /consumer/orders
9. Order delivered                     → status updated, consumer prompted to review
```

---

## 10. Bonus Features

- [ ] Payment history and invoice/receipt in Consumer dashboard
- [ ] Multiple delivery order batching
- [ ] Farmer pickup scheduling
- [ ] Delivery heatmap analytics in Admin
- [ ] Compare multiple nearby markets on pricing page
- [ ] Price trend charts over time
- [ ] Voice command history display
- [ ] AI-based future price prediction
- [ ] Call Delivery Partner button on tracking page