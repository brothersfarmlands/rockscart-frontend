/**
 * Words and details on the one-page website (rockscart.com).
 * Change them here; the page updates on the next deploy.
 *
 * TO FILL IN before launch (marked "TODO"):
 *  - team: real names, roles and photos
 *  - contact: phone, address and the email inbox you actually read
 *  - store links: set VITE_GOOGLE_PLAY_URL and VITE_APP_STORE_URL in Vercel
 *    (until then the buttons say "Coming soon")
 */

export const about = {
  title: "Fresh groceries, from local farms to your door.",
  paragraphs: [
    "RocksCart is a fresh grocery delivery service from Brothers Farmlands. We bring seasonal vegetables, sweet fruits, pulses, cooking oils and rice from trusted farms and suppliers straight to Indian kitchens.",
    "Order in a few taps on the RocksCart app, choose the pack size that suits your family, and get your basket delivered fresh, with clear prices and no surprises.",
  ],
  facts: [
    { value: "4", label: "Fresh aisles" },
    { value: "130+", label: "Products" },
    { value: "15 min", label: "Delivery target" },
  ],
};

export const vision = {
  statement:
    "To make fresh, honest food the easiest choice for every Indian home.",
  points: [
    {
      title: "Farm fresh",
      text: "Shorter journeys from the farm to your kitchen, so food reaches you at its best.",
    },
    {
      title: "Fair for everyone",
      text: "Fair prices for families and fair, steady business for the farmers who grow our food.",
    },
    {
      title: "Simple to use",
      text: "An app anyone in the family can use, in English or Hindi, with familiar products and pack sizes.",
    },
  ],
};

/** TODO: replace with the real team (photo: put the file in src/assets/team/ and import it). */
export const team: { name: string; role: string; photo?: string }[] = [
  { name: "Founder", role: "Founder & CEO" },
  { name: "Operations lead", role: "Sourcing & Operations" },
  { name: "Delivery lead", role: "Delivery & Customer Care" },
  { name: "Technology lead", role: "Technology" },
];

/** TODO: confirm the email and add phone, WhatsApp, address and social links. Empty ones are hidden. */
export const contact = {
  email: "hello@rockscart.com",
  phone: "",
  whatsapp: "",
  address: "",
  instagram: "",
  facebook: "",
};
