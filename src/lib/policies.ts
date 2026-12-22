import { commerce, site } from "@/lib/site";
import { formatPrice } from "@/lib/utils";

/**
 * ⚠ DRAFT POLICY TEXT: sensible defaults for an Indian D2C store, written so
 * the site is complete. The client must confirm every term (return window,
 * dispatch times, refund timelines) and ideally have them reviewed before launch.
 * Payment gateways such as Razorpay require these pages to be live.
 */

export type Policy = { slug: string; title: string; summary: string; sections: { heading: string; body: string[] }[] };

const contactLine = () =>
  [site.email && `email ${site.email}`, site.phone && `call ${site.phone}`].filter(Boolean).join(" or ") ||
  "use the form on our Contact page";

export function getPolicies(): Policy[] {
  return [
    {
      slug: "shipping",
      title: "Shipping policy",
      summary: "How and when we deliver your order.",
      sections: [
        {
          heading: "Where we ship",
          body: ["We deliver to serviceable pincodes across India. If your pincode can't be served, we'll contact you and refund any online payment in full."],
        },
        {
          heading: "Dispatch and delivery times",
          body: [
            "Orders are usually dispatched within 1–2 working days of being confirmed.",
            "Delivery typically takes 3–7 working days after dispatch, depending on your location. Remote areas may take longer.",
          ],
        },
        {
          heading: "Shipping charges",
          body: [
            `Shipping is free on orders of ${formatPrice(commerce.freeShippingThreshold)} or more. Below that, a flat fee of ${formatPrice(commerce.shippingFee)} applies.`,
          ],
        },
        {
          heading: "Tracking",
          body: ["You can check your order status at any time on our Track order page using your order number and mobile number."],
        },
      ],
    },
    {
      slug: "returns",
      title: "Returns & refunds",
      summary: "What to do if something isn't right with your order.",
      sections: [
        {
          heading: "Damaged, leaking or wrong items",
          body: [
            "If your order arrives damaged, leaking or incorrect, contact us within 48 hours of delivery with your order number and photos of the parcel and product. We'll send a replacement or issue a refund.",
          ],
        },
        {
          heading: "Opened products",
          body: ["For hygiene and safety reasons, we can't accept returns of personal care products once they've been opened or used, unless they are faulty."],
        },
        {
          heading: "Unopened products",
          body: ["Unopened products in their original packaging may be returned within 7 days of delivery. Return shipping costs are the customer's responsibility unless the item was faulty or incorrect."],
        },
        {
          heading: "Refunds",
          body: [
            "Approved refunds for online payments go back to the original payment method within 5–7 working days. For cash on delivery orders, we refund to your bank account or UPI ID.",
          ],
        },
        { heading: "Cancellations", body: [`You can cancel an order before it ships. To cancel, ${contactLine()} with your order number.`] },
      ],
    },
    {
      slug: "privacy",
      title: "Privacy policy",
      summary: "What information we collect and how we use it.",
      sections: [
        {
          heading: "What we collect",
          body: [
            "When you place an order, we collect your name, email, mobile number and delivery address. When you contact us, we collect the details you include in your message.",
            "Card, UPI and bank details are handled directly by our payment partner, Razorpay. We never see or store them.",
          ],
        },
        {
          heading: "How we use it",
          body: ["We use your information to process and deliver your order, send updates about it, respond to your questions and meet legal obligations. We don't sell your personal data."],
        },
        {
          heading: "Sharing",
          body: ["We share only what's necessary with service providers who help us run the store, such as our payment gateway and delivery partners."],
        },
        {
          heading: "Your device",
          body: ["Your cart, and your delivery details if you choose to save them, are stored in your own browser so you don't need to re-enter them. You can clear them at any time by clearing your browser storage."],
        },
        { heading: "Your choices", body: [`To access, correct or delete your information, ${contactLine()}.`] },
      ],
    },
    {
      slug: "terms",
      title: "Terms of service",
      summary: "The terms that apply when you shop with us.",
      sections: [
        {
          heading: "About these terms",
          body: [`This website is operated by ${site.name}. By placing an order, you agree to these terms and to our shipping, returns and privacy policies.`],
        },
        {
          heading: "Products",
          body: [
            "Our products are for external use only unless the label says otherwise. Read the label before use, do a patch test, and consult a qualified physician if you are pregnant, nursing, have a medical condition or are taking medication.",
            "Product images are illustrative; packaging may vary.",
          ],
        },
        {
          heading: "Prices and payment",
          body: ["All prices are in Indian Rupees and include applicable taxes. We may change prices at any time, but the price you see at checkout is the price you pay for that order."],
        },
        {
          heading: "Orders",
          body: ["We may cancel an order if a product becomes unavailable, if there's a pricing error, or if we suspect fraud. If you've paid online, we'll refund you in full."],
        },
        { heading: "Contact", body: [`For questions about these terms, ${contactLine()}.`] },
      ],
    },
  ];
}

export function getPolicy(slug: string) {
  return getPolicies().find((p) => p.slug === slug) ?? null;
}
