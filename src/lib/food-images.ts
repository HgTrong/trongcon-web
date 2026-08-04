/** Curated Unsplash plates for seeded foods — match by keyword in food name. */

const FOOD_IMAGES: { match: RegExp; src: string; alt: string }[] = [
  { match: /chicken|gà/i, src: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=600&q=80", alt: "Chicken" },
  { match: /turkey|gà tây/i, src: "https://images.unsplash.com/photo-1574672280600-4accfa5b6f98?auto=format&fit=crop&w=600&q=80", alt: "Turkey" },
  { match: /beef|sirloin|bò/i, src: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", alt: "Beef" },
  { match: /pork|bacon|ham|lợn|heo/i, src: "https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?auto=format&fit=crop&w=600&q=80", alt: "Pork" },
  { match: /lamb|cừu/i, src: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=600&q=80", alt: "Lamb" },
  { match: /salmon|cá hồi/i, src: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80", alt: "Salmon" },
  { match: /tuna|cá ngừ/i, src: "https://images.unsplash.com/photo-1625937755635-9d6a6c0c0e0b?auto=format&fit=crop&w=600&q=80", alt: "Tuna" },
  { match: /cod|tilapia|cá/i, src: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80", alt: "Fish" },
  { match: /shrimp|crab|sardine|tôm|cua/i, src: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=600&q=80", alt: "Seafood" },
  { match: /egg white|lòng trắng/i, src: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=600&q=80", alt: "Egg white" },
  { match: /egg|trứng/i, src: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=600&q=80", alt: "Eggs" },
  { match: /yogurt|sữa chua/i, src: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80", alt: "Yogurt" },
  { match: /cottage|cheddar|mozzarella|cheese|phô mai/i, src: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=600&q=80", alt: "Cheese" },
  { match: /milk|sữa/i, src: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80", alt: "Milk" },
  { match: /tofu|tempeh|edamame/i, src: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80", alt: "Plant protein" },
  { match: /whey|casein|pea protein|protein powder|protein bar/i, src: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=600&q=80", alt: "Protein" },
  { match: /brown rice|gạo lứt/i, src: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=600&q=80", alt: "Brown rice" },
  { match: /jasmine|white rice|rice noodle|cơm|gạo/i, src: "https://images.unsplash.com/photo-1516684732709-4d9945b13eaa?auto=format&fit=crop&w=600&q=80", alt: "Rice" },
  { match: /quinoa/i, src: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80", alt: "Quinoa" },
  { match: /oat|oatmeal|yến mạch/i, src: "https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=600&q=80", alt: "Oats" },
  { match: /pasta|couscous|mì/i, src: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=600&q=80", alt: "Pasta" },
  { match: /bagel|bread|tortilla|bánh/i, src: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80", alt: "Bread" },
  { match: /rice cake/i, src: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80", alt: "Rice cake" },
  { match: /sweet potato|khoai lang/i, src: "https://images.unsplash.com/photo-1596097632521-fa4b0c2c0d0a?auto=format&fit=crop&w=600&q=80", alt: "Sweet potato" },
  { match: /potato|khoai/i, src: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80", alt: "Potato" },
  { match: /corn|bắp/i, src: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=600&q=80", alt: "Corn" },
  { match: /lentil|chickpea|bean|đậu/i, src: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80", alt: "Legumes" },
  { match: /banana|chuối/i, src: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80", alt: "Banana" },
  { match: /apple|táo/i, src: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80", alt: "Apple" },
  { match: /orange|cam/i, src: "https://images.unsplash.com/photo-1547514701-42782126185d?auto=format&fit=crop&w=600&q=80", alt: "Orange" },
  { match: /blueberry|strawberry|grape|mango|watermelon|date|berry|trái/i, src: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=600&q=80", alt: "Fruit" },
  { match: /broccoli|bông cải xanh/i, src: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=600&q=80", alt: "Broccoli" },
  { match: /spinach|kale|rau/i, src: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80", alt: "Greens" },
  { match: /carrot|cà rốt/i, src: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=600&q=80", alt: "Carrot" },
  { match: /pepper|tomato|cucumber|mushroom|asparagus|cauliflower|zucchini|bok|đậu que|cà chua/i, src: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80", alt: "Vegetables" },
  { match: /avocado|bơ/i, src: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80", alt: "Avocado" },
  { match: /almond|walnut|cashew|peanut|chia|flax|hạt/i, src: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=600&q=80", alt: "Nuts" },
  { match: /olive oil|coconut oil|butter|dầu|bơ lạt/i, src: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80", alt: "Oil" },
  { match: /honey|mật/i, src: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80", alt: "Honey" },
  { match: /chocolate|socola/i, src: "https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=600&q=80", alt: "Chocolate" },
  { match: /hummus|salsa/i, src: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=600&q=80", alt: "Dip" },
];

const FALLBACK =
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=600&q=80";

const MEAL_HERO =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=2000&q=80";

export function foodImageForName(name: string): string {
  const n = name.trim();
  if (!n) return FALLBACK;
  for (const row of FOOD_IMAGES) {
    if (row.match.test(n)) return row.src;
  }
  return FALLBACK;
}

export function mealPlanHeroImage(): string {
  return MEAL_HERO;
}

export function mealSlotLabel(name: string): { tone: string; short: string } {
  const n = name.toLowerCase();
  if (n.includes("sáng") || n.includes("break")) return { tone: "text-amber-300", short: "Sáng" };
  if (n.includes("trưa") || n.includes("lunch")) return { tone: "text-sky-300", short: "Trưa" };
  if (n.includes("chiều") || n.includes("snack")) return { tone: "text-teal-300", short: "Phụ" };
  if (n.includes("tối") || n.includes("dinner")) return { tone: "text-rose-300", short: "Tối" };
  return { tone: "text-[#ff8a90]", short: name.slice(0, 8) || "Bữa" };
}
