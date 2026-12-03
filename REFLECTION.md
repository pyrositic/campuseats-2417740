# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
   building the ui imperatively requires you to create whats the next step or build how the ui would look like for current data manually. while declaratively only requires you only to describe how it should look like.

2. Why must a component name start with a capital letter?
   to differentiate html built in tag and our component

3. What does a fragment <>...</> do, and why not just use a <div>?
   it returns multiple elements from the component without adding extra element to the html. div will add unnecessary wrapper that can clutter the page

4. Name one benefit of splitting the UI into small components.
   You can reuse the components in other places

# Week 6

1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page.
   Name the functions in your own code that run, and say why you never call setOrders yourself.
   1. clicking Place order will run handleSubmit in CheckoutForm and run validate(values)
   2. If theres no error, it will call onPlaceOrder(values) ( is handlePlaceOrder in CartPage)
   3. then that function runs placeOrders(user, cart, details) from services/orders.js that groups it by vendorId and saves one order/ vendor with a writeBatch & batch.commit()
   4. after the work is saved, clearCart() runs and then go to('/orders'), so the cart is not lost.
   5. On the Orders page useMyOrders listens with subscribeToMyOrders that uses onSnapshot filtered by ('studentUid', '==', uid). I dont call setOrders because I only write to Firestore and the listener sends the new data back and updates the state by itself. after placing, createdAt is still empty because of serverTimestamp(), so the page shows 'just now'

2. Why is orders a top-level collection, and why does each order copy vendorName and each item’s name and price instead of
   storing only IDs?
   orders is top-level because students and vendors need to query it from different sides. student needs all orders from every vendors with ('studentUid', '==', uid). and vendor needs all orders for their shop. If orders were inside each vendor, the student's query have to search every vendor. It also means the security rules only protect one path. I copy vendorName and each item name and price because order is a record of what happened during that time only. If I stored only IDs and if the vendor changed the item price or delete an item, the old order would show the wrong total or missing menu. Firestore also has no joins, so showing IDs only would need extra reads for every item. Copying makes each order complete on its own and total always matches the items inside

3. Personal feature
   The data is in vendors/{vendorId}/menu/{itemId}. each menu has a keywords field like 'nasi','rice'. the line is:
   query(menuRef, where('keywords', 'array-contains', word))
   word came from VendorPage that does query.trim().toLowerCase().split(/\s+/)[0]. array-contains only detects one whole word only. so nasi shows 3 items but na shows none. Because Firestore does the filtering, the page did not use .filter(). It is still onSnapshot so changing keywords in the console updates the results on time

4. Bug
   Searching by keyword updated the url, but it does not work because it still display all the menu and not filter them. in
   src/hooks/useVendor.js, useVendor(vendorId) didnt accept word as 2nd parameter, did not pass it to subscribeToMenu and
   did not include it in useEffect which leads to it defaulted t o "". therefore, I updated it to accept the word, split subscribeToVendor and subscribeToMenu into separate hooks, pass it and and added [vendorId, word] to its dependency array.

# Week 7

1. Copy one rule from your firestore.rules (the order or the menu rule) and explain it line by line: who is allowed, and which
condition stops everyone else

   match /menu/{itemId} {
   allow read: if true;
   allow write: if isAdmin() || (signedIn() && vendorOwner(vendorId) == request.auth.uid);
   }

   the first line (line 46) match every item inside vendors menu subcollection (price, status, keywords). the second line (line 47)
   gives users access to read the menu without logging in. the allow write line checks; 1) if the user is admin 2) user signed in and
   is the owner of the shop (it checks if ownerUid = user uid). if user is none of these roles (student or another vendor), it will
   block the request.

2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?

   a. users
      admin or the user themselves can read it. user can write their profile (names) but are not able to change the roles.
      only admin are allowed to change the roles of the user

   b. vendors
      every user can read approved shops, however, unapproved shops can only be read by the admin and shop's owner. any user can
      create vendor application and the shop's owner can update their own shop but only admin can update or delete

   c. menu
      every user can see or read the menu, however, only the shop's owner or admin can update or modify it

   d. orders
      student that ordered it, the shop owner, and admin can read it. the vendor can update the status of the order. the student 
      can create order, cancel it, or update pickup time.

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?
   it only hides the UI, not the database. student can run updateDoc() from the console to modify it. the firestore.rules stops
   this instances because it checks every request before allowing any read or write.



