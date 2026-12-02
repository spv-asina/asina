# CRUNCH! — standalone public demo

Isolated at /asina/demos/crunch/. No navigation links from the main portfolio; noindex is not authentication.

## Analytics
Create a separate Yandex Metrica counter for the exact demo URL. Put its numeric ID in metrika-config.js. The counter initializes only after explicit analytics consent; Webvisor is disabled, no checkout fields are transmitted or logged. Configure JavaScript event goals: catalog_click, view_catalog, add_to_cart, remove_from_cart, open_cart, begin_checkout, demo_order_complete. The last event is a simulated order, not an actual purchase or real revenue. Ecommerce dataLayer add/remove events are enabled; no purchase event is recorded. Use Metrica debug mode to verify requests after activation. All user-entered demo form fields are local and cleared on completion. No payment, delivery or order server.

## Deploy
Existing GitHub Pages branch deployment publishes this directory on main. No other portfolio files need to change.
