# Metal Masala presentation plan

Use this with the 11-slide **Metal Masala – Capstone Presentation** PowerPoint. The speaking and live demo target is **8 minutes 25 seconds**. Faculty questions can follow slide 11. All code paths below are relative to the repository root.

## Speaker order and timing

| Presenter | Slides | Clock | Time | What faculty will see |
| --- | --- | --- | --- | --- |
| Mehak | 1–3 | 0:00–2:00 | 2:00 | The project, the raw Node and Express entry points, and a filtered catalogue response |
| Nitesh | 4–5 | 2:00–3:40 | 1:40 | The request layers, a successful pricing quote, and a validation error |
| Tanishq | 6–7 | 3:40–5:45 | 2:05 | The Mongoose connection, then the same new product in admin, MongoDB and the shop |
| Aakash | 8–11 | 5:45–8:25 | 2:40 | Customer and admin permissions, a live order update, and the closing recap |

## Before faculty arrive

### Start and check the app

Use one machine for the slides and demos. If the services are already running, go straight to the checks. Otherwise, run the commands below in separate terminals from the repository root and leave them running.

| Terminal | Command | Ready when |
| --- | --- | --- |
| MongoDB | `cd server && npm run db:local` | `npm run db:ping` succeeds from the server directory |
| API | `cd server && npm run db:ping && npm run dev` | [API health](http://localhost:4000/api/v1/health) reports `data.db.state` as `connected` |
| Storefront | `cd client && npm run dev` | [The shop](http://localhost:5173/shop) displays products |

- For an empty development database, run `npm run seed -- --import` from `server/` after the ping succeeds and before starting the API. You should see the seeded products, categories and accounts. If your checkout lacks `db:local`, use a running local MongoDB service as described in [MongoDB setup](docs/mongodb-setup.md).
- If you use a separate database for the presentation, point the API, seed command and Compass at that same database. The default local URI is `mongodb://127.0.0.1:27017/metal_masala`. Keep your actual environment file and connection credentials off the projected screen.
- Project a display with the PowerPoint, editor and browser accessible by app switch. Set the editor and API client font large enough to read from the back of the room. Close unrelated tabs and silence notifications. Have one person watch the timer and signal at **2:00**, **3:40** and **5:45**.

### Open the screens in advance

| Owner | Have ready |
| --- | --- |
| Mehak | The filtered products request for slide 3. Editor tabs at [the raw HTTP server](server/src/native/server.js#L78) and [the Express API mount](server/src/app.js#L27). |
| Nitesh | The product lookup and both quote requests for slide 5 in Postman, VS Code REST Client or a terminal. Editor tabs at [the pricing route](server/src/routes/pricing.routes.js), [the controller](server/src/controllers/pricing.controller.js#L4) and [the pricing service](server/src/services/pricing.service.js#L27). |
| Tanishq | [Admin Products](http://localhost:5173/admin/products) with the **Add product** form filled in. MongoDB Compass open to the `products` collection with the SKU filter typed. A second tab on [the shop](http://localhost:5173/shop). |
| Aakash | Separate browser profiles for customer and admin. The customer profile has one tab for the role check and another for **Track order**. The admin profile has **Orders** filtered to the same order number. The order should start in **Placed**. |

Use the seeded customer `aarav@example.com` and admin `admin@metalmasala.in`, or equivalent demo accounts. Retrieve the local demo password from your own setup and sign in before projecting. Two ordinary tabs in the same browser profile share the session. Use two profiles or a regular and a private window for the customer/admin comparison.

### Prepare a rehearsal backup

- Save an example of the catalogue response and the two pricing responses with the status codes visible.
- Save a separate rehearsal product so you can show its admin entry, MongoDB document and storefront page if the live create stalls. Give the rehearsal and live products different names and SKUs.
- Rehearse the order transition using one order. Reserve a second order in **Placed** for the presentation. If needed, sign in as the demo customer, add an in-stock item, complete local checkout using **Cash on delivery**, and open **Track order** from the confirmation page. Copy the order number into the admin search box. Keep the customer tracking tab open before any status change.

## Slide 1 — Metal Masala

**Mehak · 0:00–0:20 · 20 seconds**

1. Stand on the title slide and greet the faculty.
2. **Say:** “Good morning. We’re Mehak, Nitesh, Tanishq and Aakash. Metal Masala is our full-stack jewellery storefront. Each of us will show the part of the backend we built, using the code and the running application.”
3. Advance as soon as you finish the introduction.

## Slide 2 — The project

**Mehak · 0:20–0:50 · 30 seconds**

1. Point to the storefront screenshot. Identify the jewellery catalogue and filters. Mention that customers can place and track orders and staff can manage the catalogue and fulfilment.
2. **Say:** “React and Vite run the storefront. The browser asks our Express API for product data. The current API reads and writes that data in MongoDB. Socket.IO delivers live order updates.”
3. Keep the slide visible and use the last few seconds to connect the overview to your part. **Say:** “We started by building the catalogue API.”
4. Advance to slide 3 before opening the editor.

## Slide 3 — Node.js and Express

**Mehak · 0:50–2:00 · 70 seconds**

1. **0:50–1:02 — Explain your contribution.** Say: “I built a raw Node HTTP server to work through methods, routes and status codes. Then I built the Express endpoints for products and categories. The first version kept catalogue data in JSON behind a repository interface.”
2. **1:02–1:27 — Show two code locations.**
   - In [`server/src/native/server.js`](server/src/native/server.js#L78), point to `http.createServer`. Scroll only far enough to show `/native/products` and the manual `GET` method check.
   - Switch to [`server/src/app.js`](server/src/app.js#L27) and point to `app.use('/api/v1', rateLimits.general, apiRouter)`. Explain that Express mounts the grouped API routes under one prefix. If asked about the product route itself, open [`product.routes.js`](server/src/routes/product.routes.js) at `router.route('/')` and its `.get(...)` handler.
3. **1:27–1:52 — Run the live catalogue request.** In the API client, send:

   ```http
   GET http://localhost:4000/api/v1/products?category=jhumkas&limit=2
   ```

   Point to **HTTP 200**, the two entries in `data`, and `meta.limit: 2`. Show that `meta.total` counts matching products across pages. You can change `limit` to `1` and resend if the clock allows. The current app serves this request from MongoDB.
4. **1:52–2:00 — Hand off.** Return to the deck, advance to slide 4 and say: “Nitesh will show how we organised the code behind those routes and handled invalid requests.”
5. **Backup:** If the API client fails, open the same GET URL in the browser or show the saved response. Point to the filter and pagination fields and hand over.

## Slide 4 — API architecture

**Nitesh · 2:00–2:45 · 45 seconds**

1. **2:00–2:12 — Introduce your contribution.** Say: “I reorganised the API into routes, controllers, services and repositories. A route matches the request. A controller handles HTTP, a service applies the business rules, and a repository reads or writes data.”
2. **2:12–2:34 — Trace the pricing endpoint in the editor.**
   - Open [`server/src/routes/pricing.routes.js`](server/src/routes/pricing.routes.js). Point to `router.post('/quote', validate({ body: pricingBody }), catchAsync(createQuote))`. Explain that the validation step runs before the controller.
   - Switch to [`server/src/controllers/pricing.controller.js`](server/src/controllers/pricing.controller.js#L4). Point to `quoteCart(req.validated.body)` and `sendSuccess`. Explain that the controller sends the service result in the shared response format.
3. **2:34–2:45 — Move to the example.** Say: “The quote service reads catalogue prices and applies shipping rules. The validation middleware and shared error handler give the client a consistent error when inputs fail. I also set up validated environment configuration and the standalone database ping.” Return to the deck and advance to slide 5.

## Slide 5 — Pricing and validation

**Nitesh · 2:45–3:40 · 55 seconds**

1. **Prepare before the talk.** Open [`server/api-tests/phase-2.http`](server/api-tests/phase-2.http) and run the named `phaseTwoProduct` request. It looks up the seed product `chandni-chowk-jhumka`. If you are using Postman or curl, copy `data.id` from that lookup into both request bodies. Use the ID from the running API because the seed file ID can differ from the stored MongoDB ID.
2. **2:45–3:07 — Send the valid quote.** Use **POST** at `http://localhost:4000/api/v1/pricing/quote` with `Content-Type: application/json` and the body below. Replace `PRODUCT_ID_FROM_LOOKUP` with the actual ID.

   ```json
   {
     "items": [{ "productId": "PRODUCT_ID_FROM_LOOKUP", "qty": 1 }],
     "paymentMethod": "cod"
   }
   ```

   Point to **HTTP 200** and `data.subtotal`, `data.shipping`, `data.codFee` and `data.total`. With the seed price and default settings, the API returns **₹927** from ₹799 for the item, ₹79 shipping and ₹49 for cash on delivery. If the demo configuration has changed, read the values returned.
3. **3:07–3:25 — Send the invalid quote.** Duplicate the request and change only `qty` to `0`. Point to **HTTP 422**, `error.code: VALIDATION_ERROR`, `error.details[0].field: items.0.qty` and `requestId`. If the headers are visible, show that `X-Request-Id` carries the same ID. **Say:** “Validation stops the request here. The request ID lets us match this response to the server log.”
4. **3:25–3:34 — Show one code anchor.** In [`pricing.service.js`](server/src/services/pricing.service.js#L7), point to `calculateQuote` computing shipping and the COD fee. If the faculty asks about the error instead, show [`validate.js`](server/src/middleware/validate.js) creating the `422` error and [`errorHandler.js`](server/src/middleware/errorHandler.js#L73) forwarding it to the shared response.
5. **3:34–3:40 — Hand off.** Return to the deck, advance to slide 6 and say: “Tanishq connected the running API to MongoDB. He’ll show a write that you can see in both the database and the store.”
6. **Backup:** Show the saved `200` and `422` responses side by side. If the valid request returns `422`, check that the ID came from today’s lookup and that `qty` is a number.

## Slide 6 — MongoDB and commerce

**Tanishq · 3:40–4:30 · 50 seconds**

1. **3:40–3:50 — Set the context.** Say: “Nitesh prepared and verified the database environment. I connected MongoDB to the running Express app through Mongoose and moved the catalogue, carts and orders onto it.”
2. **3:50–4:13 — Show how the API connects.**
   - In [`server/src/config/db.js`](server/src/config/db.js#L29), point to `connectDB` and `await mongoose.connect(uri, { dbName: name, ... })`. Say that the configuration supplies the target and database name.
   - In [`server/src/server.js`](server/src/server.js), find `await connectDB()` and `server.listen`. Point out their order so faculty can see that the app waits for MongoDB before accepting requests.
3. **4:13–4:25 — Show the product model.** In [`server/src/models/Product.js`](server/src/models/Product.js), point to `price` and the `category` reference. **Say:** “The schema checks values such as price and links each product to its category.” If asked about reporting, open [`analytics.service.js`](server/src/services/analytics.service.js) and point to an aggregation.
4. **4:25–4:30 — Return to the deck.** Advance to slide 7. Tell faculty they’ll see the product move through the form, the database and the storefront.

## Slide 7 — Product persistence demo

**Tanishq · 4:30–5:45 · 75 seconds**

### Fill this form before your turn

Open [Admin Products](http://localhost:5173/admin/products) as admin, click **Add product**, fill every required field and leave it open. The sample below uses a seed image path. If the optional photo is absent, the storefront renders its product illustration.

| Field | Example value |
| --- | --- |
| Product name | `Faculty Demo Jhumka` |
| Slug | `faculty-demo-jhumka-01` |
| SKU | `MM-FACULTY-01` |
| Category, material, finish | **Jhumkas**, **Brass**, **Oxidized silver** |
| Price, compare-at price, stock | `749`, leave compare-at price empty, `5` |
| Image URL | `/products/chandni-chowk-jhumka-1.webp` |
| Image alt text | `Faculty demo jhumka` |
| Artisan or studio, region, technique | `Demo Studio`, `Jaipur`, `Hand-oxidized cast brass` |
| Weight, length, care notes | `18` g, `55` mm, `Keep dry and wipe with a soft cloth.` |
| Tagline | `An oxidized brass jhumka.` |
| Description | `An oxidized brass jhumka with a bell-shaped drop and a hand-finished surface.` |

Leave optional tags and flags at their defaults. Check that the sample slug and SKU are unused. If you change them, update the Compass filter and the shop shortcut before presenting.

### Run the demo

1. **4:30–4:50 — Save in admin.** Switch to the prefilled form. Point to the **name**, **SKU** and **price**, then click **Save product** once. When the drawer closes, point to the new item in the admin list. If browser Network is already open, show **POST /api/v1/products → 201 Created**.
2. **4:50–5:08 — Confirm the MongoDB write.** Switch to Compass. Use the same database as the API, open **products** and run `{ "sku": "MM-FACULTY-01" }`. Point to the new document’s `_id`, `sku` and `price`. **Say:** “This is the record the API just wrote.”
3. **5:08–5:24 — Verify the public read.** Open the shop and search for **Faculty Demo Jhumka**. Point to the listing and price. If search takes too long, open [the product URL](http://localhost:5173/product/faculty-demo-jhumka-01) using the slug you chose. Keep the Compass and storefront values visible in succession so faculty can match them.
4. **5:24–5:38 — Show the write in code.** In [`server/src/repositories/mongo/product.repo.js`](server/src/repositories/mongo/product.repo.js#L204), point to `Product.create(...)` in the `create` method. Explain that later reads retrieve the saved record from MongoDB.
5. **5:38–5:45 — Hand off.** Return to the deck, advance to slide 8 and say: “Aakash will show who can use the staff tools and how an order change reaches the customer.”
6. **Backup:** For a duplicate slug or SKU, use the rehearsed record and show its saved document and storefront page. If Compass is unavailable, load `GET /api/v1/products/<slug>` and show the saved ID, SKU and price. After the talk, remove only temporary demo products you created in the development database.

## Slide 8 — Authentication and roles

**Aakash · 5:45–6:35 · 50 seconds**

1. **5:45–5:55 — Explain sign-in and access.** Say: “I added sign-in, JWT sessions and role checks. We hash passwords with bcrypt. The client uses an access token, and a rotating HttpOnly cookie refreshes the session.”
2. **5:55–6:12 — Show the backend check.** In [`server/src/middleware/auth.js`](server/src/middleware/auth.js#L8), point to `protect` reading the bearer token and calling `verifyAccessUser`. That service checks the token and loads the current account. Point to `restrictTo` inspecting `req.user.role`. If asked for a concrete rule, open [`permissions.js`](server/src/config/permissions.js) and show that `product:write` allows managers and admins.
3. **6:12–6:28 — Compare customer and admin.** In the signed-in customer profile, open [`/admin/orders`](http://localhost:5173/admin/orders). Expect the **Not for your account** screen. In the separate signed-in admin profile, open the same URL and show the order table. Explain that the screen demonstrates the UI guard. The API enforces its own role check in [`adminOrder.routes.js`](server/src/routes/adminOrder.routes.js).
4. **6:28–6:35 — Set up the next action.** Keep the admin tab ready, switch to the deck and advance to slide 9. **Say:** “Now I’ll change an order in admin and show what the customer sees.”
5. **Backup:** If a customer tab redirects to sign-in, use the prepared signed-in customer profile or the rehearsal screenshot of the denial. Cover the role check in code and use the rest of the time for slide 9.

## Slide 9 — Live order tracking

**Aakash · 6:35–7:55 · 80 seconds**

1. **6:35–6:47 — Establish the starting state.** In the customer profile, show the real tracking page at `/orders/<id>`. Point to the order number and **Placed** as the current step. Keep this page open. If possible, show the customer and admin windows side by side.
2. **6:47–7:04 — Update the same order as admin.** In [Admin Orders](http://localhost:5173/admin/orders), locate the row by the exact order number. Use its **Status** dropdown to select **Confirmed**. The selection submits the update immediately. Wait for the **Order status updated** message or the updated dropdown.
3. **7:04–7:20 — Show the customer result.** With the customer tab still open, point to **Confirmed** becoming the active step. Keep the browser on the page without reloading. **Say:** “That update arrived live from the backend while the customer was already watching.”
4. **7:20–7:45 — Show the code path.**
   - Open [`server/src/services/order.service.js`](server/src/services/order.service.js#L301). Point to `await order.save()` followed by `bus.emit(EVENTS.ORDER_STATUS_CHANGED, ...)`.
   - Open [`server/src/events/listeners/socket.listener.js`](server/src/events/listeners/socket.listener.js#L13). Point to the emit of `order:status` to the `order:<id>` room.
   - If you have five seconds left, show [`client/src/hooks/useOrderLive.js`](client/src/hooks/useOrderLive.js#L11). Explain that receiving the event invalidates the cached order and refetches its data. The customer’s timeline updates without a full page reload.
5. **7:45–7:55 — Close the demo.** Return to the deck. Say: “The database holds the new status. The event delivers the update to the customers connected to that order’s room.” Advance to slide 10.
6. **Backup:** If the chosen order has advanced, switch to the spare **Placed** order. If live order tracking is unavailable, open the same [product page](http://localhost:5173/product/chandni-chowk-jhumka) in two tabs and show the viewer count rise when the second opens. If the connection is unavailable for both demos, use your rehearsal recording or screenshots and walk through the handler.

## Slide 10 — Team contributions

**Aakash · 7:55–8:15 · 20 seconds**

1. Point across the four names in order. **Say:** “Mehak built the catalogue API. Nitesh added the request layers, pricing and validation. Tanishq connected the catalogue and commerce to MongoDB. I added account permissions and live updates.”
2. If useful, add: “We used demo payments for checkout.” Keep this recap brief and advance.

## Slide 11 — Thank you

**Aakash · 8:15–8:25 · 10 seconds**

1. **Say:** “Thank you for watching. We’re happy to answer questions about the code or show any part again.”
2. Leave the slide on screen. Each person takes questions about their own phase. Keep the relevant code tabs open and use [the implementation map](docs/07_IMPLEMENTATION_MAP.md) if faculty ask where a specific lecture topic appears.

## Faculty Q&A reference

| If asked | Presenter | Show |
| --- | --- | --- |
| How do raw Node and Express differ in your project? | Mehak | [`native/server.js`](server/src/native/server.js#L78) for manual routing and [`app.js`](server/src/app.js#L27) for the Express router mount |
| Where does the total come from, and how do errors reach the browser? | Nitesh | [`pricing.service.js`](server/src/services/pricing.service.js) computes the quote. [`validate.js`](server/src/middleware/validate.js) and [`errorHandler.js`](server/src/middleware/errorHandler.js) route validation failures to the common response. |
| Where are stock and order data stored? | Tanishq | [`Product.js`](server/src/models/Product.js) defines stock. [`order.service.js`](server/src/services/order.service.js) checks stock while creating an order and stores the order snapshot. |
| How does the app keep another customer out of an order room? | Aakash | [`sockets/index.js`](server/src/sockets/index.js#L138) looks up the order and checks ownership before joining its room. |
| Where is the course coverage recorded? | Each presenter | [Mehak, L1–L11](docs/03_BACKEND_PHASE_1_MEHAK.md), [Nitesh, L12–L20 and L29–L30](docs/04_BACKEND_PHASE_2_NITESH.md), [Tanishq, L21–L28 and L42–L44](docs/05_BACKEND_PHASE_3_TANISHQ.md), [Aakash, L31–L41](docs/06_BACKEND_PHASE_4_AAKASH.md) |
