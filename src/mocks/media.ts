// Canonical image sources are retained alongside offline-first bundled art.
const photos: Record<string, string> = {
  headphones: "1618366712010-f4ae9c647dcb",
  runners: "1600185365926-3a2ce3cdb9eb",
  tote: "1590874103328-eac38a683ce7",
  jewellery: "1608508644127-ba99d7732fee",
  ceramics: "1578749556568-bc2c40e68b61",
  chocolate: "1511381939415-e44015466834",
  speaker: "1608043152269-423dbba4e7e1",
  clothes: "1489987707025-afc232f7ea0f",
  serum: "1608571423902-eed4a5ad8108",
  tea: "1544787219-7f47ccb76574",
  food: "1596040033229-a9821ebd058d",
  watch: "1523275335684-37898b6baf30",
  books: "1544947950-fa07a98d237f",
  plant: "1485955900006-10f4d324d411",
  baby: "1522771930-78848d9293e8",
  bottle: "1602143407151-7111542de6e8",
  shoe: "1549298916-b41d501d3772",
  candles: "1603006905003-be475563bc59",
  beauty: "1556228578-0d85b1a4d571",
  trainers: "1600269452121-4f2416e55c28",
  home: "1490312278390-ab64016e0aa9",
};
export const mediaUrls = (key: string) =>
  photos[key]
    ? [640, 1280].map(
        (w) =>
          `https://images.unsplash.com/photo-${photos[key]}?auto=format&fit=crop&w=${w}&q=85`,
      )
    : [
        `/assets/images/${key}.${key === "beads" ? "png" : "jpg"}`,
        `/assets/images/${key === "shea" ? "shea-cut.png" : key === "beads" ? "beads.png" : "weave.jpg"}`,
      ];
export const material: Record<string, string> = {
  headphones: "Padded earcups & adjustable headband",
  shea: "Unrefined shea butter",
  kente: "Handwoven cotton blend",
  runners: "Knit mesh & rubber",
  tote: "Woven fibre & leather trim",
  jewellery: "Gold-tone brass",
  ceramics: "Glazed stoneware",
  chocolate: "Cocoa solids, cocoa butter & sugar",
  speaker: "Woven textile shell",
  clothes: "Combed cotton",
  serum: "Plant-based oil blend",
  weave: "Woven cotton",
  tea: "Black tea & oat biscuits",
  food: "Ground spice blend",
  watch: "Stainless steel & silicone",
  beads: "Recycled glass",
  books: "Printed paperback",
  plant: "Ceramic planter & live succulent",
  baby: "Soft cotton knit",
  bottle: "Stainless steel",
  shoe: "Leather & rubber",
  candles: "Wax & amber glass",
  beauty: "Cleanser & moisturiser",
  trainers: "Leather & rubber",
  home: "Glazed ceramic & natural wood",
};
