export type NavLink = {
  href: string
  label: string
}

export type NavColumn = {
  label: string
  links: NavLink[]
}

function shopHref(key: string, value: string) {
  return `/shop?${new URLSearchParams({ [key]: value }).toString()}`
}

export const menuColumns: NavColumn[] = [
  {
    label: "By demand",
    links: [
      { href: "/shop", label: "See all" },
      { href: shopHref("collection", "new-arrivals"), label: "New arrivals" },
      {
        href: shopHref("collection", "customer-favorites"),
        label: "Customer favorites",
      },
    ],
  },
  {
    label: "By type",
    links: [
      ["cleanser", "Cleanser"],
      ["exfoliation", "Exfoliation"],
      ["serum", "Serum"],
      ["eye-care", "Eye care"],
      ["masks", "Masks"],
      ["moisturiser", "Moisturiser"],
      ["sun-protection", "Sun protection"],
      ["body", "Body"],
      ["speciality", "Speciality"],
    ].map(([value, label]) => ({
      href: shopHref("type", value),
      label,
    })),
  },
  {
    label: "By concern",
    links: [
      ["acne", "Acne / impure skin"],
      ["aged-skin", "Aged skin"],
      ["atopic-dermatitis", "Atopic dermatitis"],
      ["combination-skin", "Combination skin"],
      ["dry-skin", "Dry skin"],
      ["hyperpigmentation", "Hyperpigmentation"],
      ["keratosis-pilaris", "Keratosis pilaris"],
      ["oily-skin", "Oily skin"],
      ["perioral-dermatitis", "Perioral dermatitis"],
      ["rosacea", "Rosacea"],
      ["seborrhoeic-dermatitis", "Seborrhoeic dermatitis"],
    ].map(([value, label]) => ({
      href: shopHref("concern", value),
      label,
    })),
  },
]

export const aboutLink: NavLink = {
  href: "/about",
  label: "About us",
}
