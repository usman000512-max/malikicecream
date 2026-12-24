-- Starter data. Prices, sizes, stock, stores and posts here are PLACEHOLDERS so the
-- shop can be tried end to end. Replace them in the admin before opening.
-- Prices are in paise: 10000 is Rs 100.

insert into public.categories (slug, name, description, sort) values
 ('classic', 'Classic ice creams', 'The flavours everyone at the table agrees on.', 1),
 ('premium', 'Premium ice creams', 'Kesar, pista and coffee, for slower spoons.', 2),
 ('chocolate', 'Chocolate collection', 'Sauce, chunks and brownie. Napkins advised.', 3),
 ('fruit', 'Fruit collection', 'Strawberry, mango and black currant.', 4),
 ('sundaes', 'Sundaes', 'Tall glass, long spoon, cherry on top.', 5),
 ('cones', 'Cones', 'For eating on the move.', 6),
 ('cakes', 'Ice cream cakes', 'Birthdays, or a Tuesday that needs one.', 7),
 ('family-packs', 'Family packs', 'Tubs and trios for the freezer at home.', 8),
 ('seasonal', 'Seasonal specials', 'Here while the fruit is good.', 9);

insert into public.flavours (slug, name, tagline, description, colour, ink, image, sort) values
 ('vanilla', 'Vanilla', 'Plain is the point', 'Flecked with vanilla seeds and happy next to anything: hot brownie, cold fruit or nothing at all.', '#FFE0A0', '#24133F', '/products/vanilla.webp', 1),
 ('strawberry', 'Strawberry', 'Pink all the way down', 'Strawberry pieces through the scoop, strawberry syrup over it, and whole berries on top.', '#FF9CC4', '#24133F', '/products/strawberry.webp', 2),
 ('chocolate', 'Chocolate', 'Dark, sticky, gone', 'Chocolate ice cream under chocolate sauce, with chunks and a corner of brownie.', '#8A5539', '#FFFFFF', '/products/chocolate.webp', 3),
 ('mango', 'Mango', 'Summer, any month', 'Golden mango scoops with fresh cubes, mango drizzle and a few chopped nuts.', '#FFC94A', '#24133F', '/products/mango.webp', 4),
 ('butterscotch', 'Butterscotch', 'Listen for the crunch', 'Caramel ice cream full of praline bits, finished with butterscotch sauce.', '#F5AC5B', '#24133F', '/products/butterscotch.webp', 5),
 ('cookies-and-cream', 'Cookies & cream', 'Crumbs included', 'Broken chocolate cookies stirred through cream ice cream, with more on top.', '#8CCBF0', '#24133F', '/products/cookies.webp', 6),
 ('kesar-pista', 'Kesar pista', 'Saffron meets pistachio', 'A saffron scoop and a pistachio scoop in the same cup, scattered with both.', '#BFD977', '#24133F', '/products/kesar-pista.webp', 7),
 ('black-currant', 'Black currant', 'Sweet with a nip', 'Mauve ice cream with a dark berry ripple and whole currants.', '#C9A6F2', '#24133F', '/products/black-currant.webp', 8),
 ('coffee', 'Coffee', 'Dessert that wakes you up', 'Mocha-brown scoops with coffee flecks and an espresso drip.', '#DDB08A', '#24133F', '/products/coffee.webp', 9),
 ('seasonal', 'Seasonal flavours', 'Now, not always', 'Whatever fruit is at its best. When the season ends, the flavour goes too.', '#FF8F7A', '#24133F', '/products/cone.webp', 10);

with p(slug, name, short, description, flavour, featured, best, combo, sort) as (values
 ('strawberry-bliss', 'Strawberry Bliss', 'Strawberry pieces, syrup and fresh berries.', 'Two pink scoops with real strawberry pieces, strawberry syrup running down the sides and fresh berries on top.', 'strawberry', true, true, true, 1),
 ('chocolate-crunch', 'Chocolate Crunch', 'Chocolate sauce, chunks and brownie.', 'Chocolate ice cream buried under glossy sauce, broken chocolate and a corner of brownie.', 'chocolate', true, true, true, 2),
 ('mango-magic', 'Mango Magic', 'Mango cubes, drizzle and chopped nuts.', 'Golden mango ice cream with mango cubes, a mango drizzle and a scatter of chopped pistachio.', 'mango', true, true, true, 3),
 ('cookies-and-cream-crush', 'Cookies & Cream Crush', 'Chocolate cookies, broken and stirred in.', 'Cream ice cream packed with crushed chocolate cookies, a ribbon of chocolate sauce and a whole cookie to finish.', 'cookies-and-cream', true, true, true, 4),
 ('classic-vanilla', 'Classic Vanilla', 'Vanilla seeds in every spoon.', 'Smooth ivory ice cream flecked with vanilla seeds.', 'vanilla', false, false, true, 5),
 ('butterscotch-crackle', 'Butterscotch Crackle', 'Praline bits and butterscotch sauce.', 'Caramel-coloured ice cream studded with praline, with butterscotch sauce and shards of brittle on top.', 'butterscotch', true, false, true, 6),
 ('kesar-pista-duo', 'Kesar Pista Duo', 'One saffron scoop, one pistachio.', 'A saffron scoop beside a pistachio scoop, topped with chopped pistachios and saffron strands.', 'kesar-pista', true, false, true, 7),
 ('black-currant-swirl', 'Black Currant Swirl', 'Berry ripple and whole currants.', 'Mauve ice cream with a dark black currant ripple and whole currants on top.', 'black-currant', false, false, true, 8),
 ('coffee-kick', 'Coffee Kick', 'Coffee flecks and an espresso drip.', 'Coffee ice cream with fine coffee flecks, espresso syrup and roasted beans.', 'coffee', false, false, true, 9),
 ('double-scoop-cone', 'Double Scoop Cone', 'Strawberry over vanilla in a waffle cone.', 'A strawberry scoop on a vanilla scoop in a crisp waffle cone, with strawberry sauce and sprinkles.', 'strawberry', true, false, false, 10),
 ('three-scoop-sundae', 'Three Scoop Sundae', 'Hot fudge, whipped cream, nuts, cherry.', 'Vanilla, chocolate and strawberry scoops in a tall glass with hot fudge, whipped cream, chopped nuts, a wafer and a cherry.', 'chocolate', true, false, false, 11),
 ('strawberry-ripple-tub', 'Strawberry Ripple Tub', 'A tub to share, or not.', 'Vanilla and strawberry swirled together in a lidded tub for the freezer.', 'strawberry', true, false, false, 12),
 ('celebration-cake', 'Celebration Ice Cream Cake', 'Strawberry, vanilla and chocolate sponge.', 'Layers of strawberry and vanilla ice cream with chocolate sponge, a chocolate drip and scoops on top.', 'chocolate', true, false, false, 13),
 ('party-trio', 'Party Trio', 'Strawberry, chocolate and mango cups.', 'One cup each of Strawberry Bliss, Chocolate Crunch and Mango Magic.', 'strawberry', false, false, false, 14)
)
insert into public.products (slug, name, short_description, description, flavour_id, is_featured, is_bestseller, counts_for_combo, sort, status, is_placeholder, storage)
select p.slug, p.name, p.short, p.description, f.id, p.featured, p.best, p.combo, p.sort, 'active', true,
  'Keep frozen at -18 °C or colder. Let it stand for a few minutes before scooping. Do not refreeze once melted.'
from p join public.flavours f on f.slug = p.flavour;

insert into public.product_categories (product_id, category_id)
select p.id, c.id from (values
 ('strawberry-bliss','classic'),('strawberry-bliss','fruit'),('strawberry-bliss','seasonal'),
 ('chocolate-crunch','classic'),('chocolate-crunch','chocolate'),
 ('mango-magic','classic'),('mango-magic','fruit'),
 ('cookies-and-cream-crush','classic'),('cookies-and-cream-crush','chocolate'),
 ('classic-vanilla','classic'),('butterscotch-crackle','classic'),
 ('kesar-pista-duo','premium'),('coffee-kick','premium'),
 ('black-currant-swirl','fruit'),('black-currant-swirl','premium'),
 ('double-scoop-cone','cones'),('three-scoop-sundae','sundaes'),
 ('strawberry-ripple-tub','family-packs'),('strawberry-ripple-tub','seasonal'),
 ('celebration-cake','cakes'),('party-trio','family-packs')
) v(p, c) join public.products p on p.slug = v.p join public.categories c on c.slug = v.c;

insert into public.product_images (product_id, url, alt, sort)
select p.id, v.url, v.alt, v.sort from (values
 ('strawberry-bliss','/products/strawberry.webp','Strawberry ice cream with syrup and fresh strawberries in a purple Malik cup',0),
 ('strawberry-bliss','/products/strawberry-scene.webp','Strawberry Bliss cup on a pink plinth with strawberries beside it',1),
 ('chocolate-crunch','/products/chocolate.webp','Chocolate ice cream with sauce, chunks and brownie in a purple Malik cup',0),
 ('chocolate-crunch','/products/chocolate-scene.webp','Chocolate Crunch cup surrounded by broken chocolate and brownie',1),
 ('mango-magic','/products/mango.webp','Mango ice cream with mango cubes and mint in a purple Malik cup',0),
 ('mango-magic','/products/mango-scene.webp','Mango Magic cup beside a cut mango',1),
 ('cookies-and-cream-crush','/products/cookies.webp','Cookies and cream ice cream with chocolate cookies in a purple Malik cup',0),
 ('classic-vanilla','/products/vanilla.webp','Vanilla ice cream with vanilla pods and a flower in a purple Malik cup',0),
 ('butterscotch-crackle','/products/butterscotch.webp','Butterscotch ice cream with praline and sauce in a purple Malik cup',0),
 ('kesar-pista-duo','/products/kesar-pista.webp','Saffron and pistachio scoops with chopped nuts in a purple Malik cup',0),
 ('black-currant-swirl','/products/black-currant.webp','Black currant ice cream with whole currants in a purple Malik cup',0),
 ('coffee-kick','/products/coffee.webp','Coffee ice cream with espresso drip and beans in a purple Malik cup',0),
 ('double-scoop-cone','/products/cone.webp','Waffle cone with strawberry and vanilla scoops and sprinkles',0),
 ('three-scoop-sundae','/products/sundae.webp','Sundae in a tall glass with fudge, whipped cream and a cherry',0),
 ('strawberry-ripple-tub','/products/tub.webp','Open family tub of strawberry ripple ice cream with a metal scoop',0),
 ('celebration-cake','/products/cake.webp','Layered ice cream cake with chocolate drip, scoops and strawberries',0),
 ('party-trio','/images/combo-cups.webp','Strawberry, chocolate and mango cups together',0)
) v(p, url, alt, sort) join public.products p on p.slug = v.p;

insert into public.product_variants (product_id, name, price, sku, sort)
select p.id, v.name, v.price, upper(replace(p.slug, '-', '')) || '-' || v.sort, v.sort from (values
 ('strawberry-bliss','Regular cup',10000,1),('strawberry-bliss','Large cup',18000,2),
 ('chocolate-crunch','Regular cup',10000,1),('chocolate-crunch','Large cup',18000,2),
 ('mango-magic','Regular cup',10000,1),('mango-magic','Large cup',18000,2),
 ('cookies-and-cream-crush','Regular cup',10000,1),('cookies-and-cream-crush','Large cup',18000,2),
 ('classic-vanilla','Regular cup',10000,1),('classic-vanilla','Large cup',18000,2),
 ('butterscotch-crackle','Regular cup',10000,1),('butterscotch-crackle','Large cup',18000,2),
 ('kesar-pista-duo','Regular cup',12000,1),('kesar-pista-duo','Large cup',20000,2),
 ('black-currant-swirl','Regular cup',12000,1),('black-currant-swirl','Large cup',20000,2),
 ('coffee-kick','Regular cup',12000,1),('coffee-kick','Large cup',20000,2),
 ('double-scoop-cone','One cone',12000,1),
 ('three-scoop-sundae','One glass',20000,1),
 ('strawberry-ripple-tub','Small tub',35000,1),('strawberry-ripple-tub','Family tub',60000,2),
 ('celebration-cake','Small cake',80000,1),('celebration-cake','Large cake',150000,2),
 ('party-trio','Three regular cups',28000,1)
) v(p, name, price, sort) join public.products p on p.slug = v.p;

insert into public.inventory (variant_id, quantity, low_stock_at)
select id, 40, 5 from public.product_variants;

insert into public.stores (slug, name, is_placeholder, sort) values ('first-store', 'Your first store', true, 1);
insert into public.store_products (store_id, product_id) select s.id, p.id from public.stores s, public.products p;

insert into public.delivery_zones (name, fee, free_over, min_order) values ('Everywhere (placeholder)', 5000, 50000, 0);
insert into public.delivery_slots (label, starts_at, ends_at) values
 ('12 pm to 3 pm', '12:00', '15:00'), ('4 pm to 7 pm', '16:00', '19:00'), ('7 pm to 10 pm', '19:00', '22:00');

insert into public.coupons (code, title, description, kind, buy_qty, free_qty, auto_apply) values
 ('CUPS2PLUS1', 'Buy any 2 cups, get 1 free', 'Put three cups in your cart and the lowest-priced one is free. It applies by itself, and works again for every three cups.', 'bundle', 2, 1, true);
insert into public.coupons (code, title, description, kind, value, min_subtotal, max_discount, per_customer_limit) values
 ('SAMPLE10', '10% off orders over ₹500', 'Sample coupon. Enter the code in your cart. Saves up to ₹100.', 'percent', 10, 50000, 10000, 1);

insert into public.blog_categories (slug, name, sort) values
 ('recipes', 'Ice cream recipes', 1), ('flavour-stories', 'Flavour stories', 2),
 ('inspiration', 'Dessert inspiration', 3), ('behind-the-brand', 'Behind the brand', 4);

insert into public.blog_posts (slug, title, excerpt, body, cover, category_id, status, is_sample, published_at)
select v.slug, v.title, v.excerpt, v.body, v.cover, c.id, 'published', true, now() - (v.days || ' days')::interval
from (values
 ('two-minute-affogato', 'A two-minute affogato', 'Hot coffee, cold vanilla and a glass you do not mind getting sticky.',
 E'Affogato is one scoop of vanilla ice cream with a shot of hot, strong coffee poured over it. It takes two minutes and needs no cooking.\n\n## What you need\n\n- 1 large scoop of vanilla ice cream\n- 1 shot of espresso, or 50 ml of very strong filter or moka coffee\n- A small glass, chilled in the freezer\n\n## How to make it\n\n1. Put the glass in the freezer for ten minutes.\n2. Make the coffee. Do not add sugar yet; the ice cream brings plenty.\n3. Scoop the ice cream into the cold glass.\n4. Pour the coffee over it at the table and eat straight away.\n\n## Change it up\n\nSwap vanilla for butterscotch and the praline stays crunchy under the coffee. With chocolate ice cream it turns into something close to a mocha.',
 '/products/vanilla.webp', 'recipes', 2),
 ('why-kesar-and-pista-work', 'Why kesar and pista belong together', 'One is floral, the other is buttery. Together they are most of the kulfi you grew up with.',
 E'Saffron tastes floral and a little like honey. On its own in a dessert it can feel thin. Pistachio is the opposite: rich, nutty and round, with not much perfume.\n\nPut them side by side and each covers for the other. That is why the pair turns up in kulfi, barfi, lassi and shrikhand.\n\n## Eating both scoops\n\nTry the saffron scoop first, while your tongue is still fresh. Then the pistachio. Then a spoon with both, which is the reason for ordering it.',
 '/products/kesar-pista.webp', 'flavour-stories', 9),
 ('five-ways-to-serve-a-tub', 'Five ways to serve one family tub', 'A tub, whatever is in the kitchen, and ten minutes before guests arrive.',
 E'A tub of ice cream does more than fill bowls. Take it out of the freezer five minutes before you start so it scoops cleanly.\n\n## 1. Biscuit sandwiches\n\nPress a scoop between two biscuits and roll the edge in chopped nuts. Freeze for 20 minutes.\n\n## 2. Gulab jamun and a scoop\n\nWarm the gulab jamun, then add the ice cream at the last second.\n\n## 3. A sundae counter\n\nPut out sauce, nuts, fruit and crushed biscuits and let everyone build their own.\n\n## 4. Thick shake\n\nThree scoops, half a glass of cold milk, ten seconds in the blender.\n\n## 5. Fruit plate\n\nSlice whatever is ripe and put one scoop in the middle.',
 '/products/tub.webp', 'inspiration', 16),
 ('the-drip-on-our-cup', 'The drip on our cup', 'Purple on top, pink running underneath, and a cone sitting on the name.',
 E'Every Malik cup is deep purple with a pink drip around the base. The colour does a job: against purple, a pink, yellow or brown scoop looks brighter.\n\nThe pink edge is drawn as if the ice cream has already started to melt down the side. You will see the same line all over this website, between sections and under pictures.\n\nThis is a sample post. Replace it with your own story from Admin, Content.',
 '/images/combo-cups.webp', 'behind-the-brand', 23)
) v(slug, title, excerpt, body, cover, cat, days) join public.blog_categories c on c.slug = v.cat;

insert into public.faqs (topic, question, answer, sort) values
 ('Products', 'What sizes can I order?', 'Each product page lists the sizes on sale and whether they are in stock. Most flavours come in a regular and a large cup.', 1),
 ('Products', 'Why is a flavour marked sold out?', 'Stock is counted for each size. If one size has run out, another may still be available on the same page.', 2),
 ('Ingredients', 'Where can I see the ingredients?', 'On the product page, under Ingredients. If the list has not been published yet, the page says so. Please contact us before ordering if you need to know.', 1),
 ('Allergies', 'I have a food allergy. What should I do?', 'Check the allergen section on the product page and contact us before you order. If allergen information is missing from a page, do not assume the product is free of anything. Many of our photos show milk, nuts and cookies.', 1),
 ('Delivery', 'Do you deliver to my area?', 'Enter your PIN code at checkout. You will see the delivery fee, or a note that we do not reach you yet, before you pay.', 1),
 ('Delivery', 'Can I collect my order instead?', 'Choose Pickup at checkout if a store near you offers it. There is no delivery fee on pickup.', 2),
 ('Orders', 'How do I track an order?', 'Open Track order and enter your order number with the phone number or email you used. If you have an account, your orders are listed there too.', 1),
 ('Orders', 'Can I cancel an order?', 'You can cancel from your account until we start preparing it. After that, contact us and we will tell you what is possible.', 2),
 ('Payments', 'How can I pay?', 'Checkout shows the methods that are switched on: online payment through Razorpay, cash on delivery, or both.', 1),
 ('Payments', 'My payment failed but money left my account.', 'Your order is only confirmed once the payment provider tells our server the money arrived. If the order still says payment pending, contact us with your order number before you pay again.', 2),
 ('Refunds', 'When do I get a refund?', 'If a paid order is cancelled, the refund goes back to the original payment method. The refund policy page has the details.', 1),
 ('Storage', 'How should I store ice cream at home?', 'Keep it at -18 °C or colder, at the back of the freezer and away from the door. Press the lid down firmly. If it has melted, do not freeze it again.', 1);

insert into public.site_settings (key, value) values
('brand', '{"name":"Malik Ice Cream","tagline":"Happiness comes in scoops","email":"","phone":"","address":"","instagram":"","facebook":"","youtube":"","preview_mode":true}'),
('announcement', '{"text":"Buy any 2 cups, get 1 free. It applies in your cart.","link":"/offers","enabled":true}'),
('hero', '{"line1":"Happiness","line2":"comes in","line3":"scoops!","copy":"Discover delicious ice cream made for your sweetest moments.","image":"/products/strawberry.webp"}'),
('delivery', '{"delivery_enabled":true,"pickup_enabled":true,"slots_enabled":true,"days_ahead":4}'),
('payments', '{"cod_enabled":true,"online_enabled":true}'),
('tax', '{"rate_percent":0,"label":"GST"}'),
('about', '{"intro":"Malik Ice Cream is for the scoop after dinner, the one after school and the one with no reason at all.","story":"This paragraph is sample text. Tell people who started Malik, where the first batch was made and which flavour came first. You can edit it in Admin, Content.","philosophy":"Ice cream should be easy to love. That means flavours you recognise, generous toppings and a cup you want to hold on to.","quality":"Say here what goes into your ice cream and where it comes from. Ingredient lists for each flavour belong on the product pages, where people look for them.","freshness":"Describe how often you make each batch, how it is kept cold on the way to the customer and what you do with anything past its best.","timeline":[{"when":"Year","title":"The first batch","text":"Add when and where Malik began."},{"when":"Year","title":"The first shop","text":"Add the opening of your first counter."},{"when":"Year","title":"The purple cup","text":"Add when the packaging you see today arrived."},{"when":"Today","title":"Online orders","text":"This website opens, and the freezer comes to you."}],"is_sample":true}'),
('pages', '{}');
