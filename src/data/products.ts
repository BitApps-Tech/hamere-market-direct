import bokChoyImage from "@/assets/product-bok-choy.jpg";
import chopsticksImage from "@/assets/product-chopsticks.jpg";
import chiliCrispImage from "@/assets/product-chili-crisp.jpg";
import dumplingsImage from "@/assets/product-dumplings.jpg";
import riceImage from "@/assets/product-jasmine-rice.jpg";
import sodaImage from "@/assets/product-lychee-soda.jpg";
import seaweedImage from "@/assets/product-seaweed.jpg";
import soySauceImage from "@/assets/product-soy-sauce.jpg";

export type Language = "en" | "zh";
/** Category filter value: "all" or an API category slug */
export type Category = string;
export type CatalogCategory = {
  id: number;
  name: string;
  slug: string;
  order: number;
};
export type Product = {
  id: number;
  en: string;
  zh: string;
  category: string;
  categoryName?: string;
  price: number;
  unit: string;
  stock: "stock" | "preorder";
  image: string;
};

export const HOME_PRODUCT_LIMIT = 8;
export const PRODUCTS_PAGE_SIZE = 8;

export const products: Product[] = [
  {
    id: 1,
    en: "Shanghai Bok Choy",
    zh: "上海青",
    category: "produce",
    price: 180,
    unit: "500g",
    stock: "stock",
    image: bokChoyImage,
  },
  {
    id: 2,
    en: "Premium Light Soy Sauce",
    zh: "特级生抽",
    category: "pantry",
    price: 420,
    unit: "500ml",
    stock: "stock",
    image: soySauceImage,
  },
  {
    id: 3,
    en: "Roasted Seaweed Crisps",
    zh: "烤海苔",
    category: "snacks",
    price: 260,
    unit: "12 pack",
    stock: "stock",
    image: seaweedImage,
  },
  {
    id: 4,
    en: "Pork & Chive Dumplings",
    zh: "猪肉韭菜水饺",
    category: "frozen",
    price: 680,
    unit: "700g",
    stock: "preorder",
    image: dumplingsImage,
  },
  {
    id: 5,
    en: "Sichuan Chili Crisp",
    zh: "四川香辣脆",
    category: "pantry",
    price: 480,
    unit: "280g",
    stock: "stock",
    image: chiliCrispImage,
  },
  {
    id: 6,
    en: "Fragrant Jasmine Rice",
    zh: "茉莉香米",
    category: "pantry",
    price: 1250,
    unit: "5kg",
    stock: "stock",
    image: riceImage,
  },
  {
    id: 7,
    en: "Sparkling Lychee Soda",
    zh: "荔枝汽水",
    category: "snacks",
    price: 390,
    unit: "3 bottles",
    stock: "preorder",
    image: sodaImage,
  },
  {
    id: 8,
    en: "Bamboo Chopstick Set",
    zh: "竹筷套装",
    category: "household",
    price: 520,
    unit: "5 pairs",
    stock: "stock",
    image: chopsticksImage,
  },
  {
    id: 9,
    en: "Napa Cabbage",
    zh: "大白菜",
    category: "produce",
    price: 150,
    unit: "1kg",
    stock: "stock",
    image: bokChoyImage,
  },
  {
    id: 10,
    en: "Aged Dark Soy Sauce",
    zh: "老抽",
    category: "pantry",
    price: 390,
    unit: "500ml",
    stock: "stock",
    image: soySauceImage,
  },
  {
    id: 11,
    en: "Wasabi Peas",
    zh: "芥末豌豆",
    category: "snacks",
    price: 220,
    unit: "150g",
    stock: "stock",
    image: seaweedImage,
  },
  {
    id: 12,
    en: "Vegetable Crystal Dumplings",
    zh: "水晶素饺",
    category: "frozen",
    price: 620,
    unit: "600g",
    stock: "preorder",
    image: dumplingsImage,
  },
  {
    id: 13,
    en: "Korean Gochujang",
    zh: "韩式辣椒酱",
    category: "pantry",
    price: 540,
    unit: "500g",
    stock: "stock",
    image: chiliCrispImage,
  },
  {
    id: 14,
    en: "Sushi Rice",
    zh: "寿司米",
    category: "pantry",
    price: 980,
    unit: "2kg",
    stock: "stock",
    image: riceImage,
  },
  {
    id: 15,
    en: "Yuzu Sparkling Water",
    zh: "柚子汽水",
    category: "snacks",
    price: 360,
    unit: "4 bottles",
    stock: "stock",
    image: sodaImage,
  },
  {
    id: 16,
    en: "Ceramic Rice Bowl Set",
    zh: "陶瓷饭碗套装",
    category: "household",
    price: 890,
    unit: "4 bowls",
    stock: "stock",
    image: chopsticksImage,
  },
  {
    id: 17,
    en: "Garlic Chives",
    zh: "韭菜",
    category: "produce",
    price: 120,
    unit: "300g",
    stock: "stock",
    image: bokChoyImage,
  },
  {
    id: 18,
    en: "Toasted Sesame Oil",
    zh: "香油",
    category: "pantry",
    price: 450,
    unit: "250ml",
    stock: "stock",
    image: soySauceImage,
  },
  {
    id: 19,
    en: "Matcha Rice Crackers",
    zh: "抹茶米饼",
    category: "snacks",
    price: 310,
    unit: "180g",
    stock: "stock",
    image: seaweedImage,
  },
  {
    id: 20,
    en: "Shrimp Wontons",
    zh: "鲜虾云吞",
    category: "frozen",
    price: 740,
    unit: "500g",
    stock: "preorder",
    image: dumplingsImage,
  },
  {
    id: 21,
    en: "Black Bean Garlic Sauce",
    zh: "蒜蓉豆豉酱",
    category: "pantry",
    price: 410,
    unit: "226g",
    stock: "stock",
    image: chiliCrispImage,
  },
  {
    id: 22,
    en: "Sweet Potato Glass Noodles",
    zh: "红薯粉条",
    category: "pantry",
    price: 280,
    unit: "400g",
    stock: "stock",
    image: riceImage,
  },
  {
    id: 23,
    en: "Calamansi Soda",
    zh: "青柠汽水",
    category: "snacks",
    price: 340,
    unit: "4 bottles",
    stock: "preorder",
    image: sodaImage,
  },
  {
    id: 24,
    en: "Bamboo Steamer Basket",
    zh: "竹蒸笼",
    category: "household",
    price: 760,
    unit: "2 tiers",
    stock: "stock",
    image: chopsticksImage,
  },
  {
    id: 25,
    en: "Enoki Mushrooms",
    zh: "金针菇",
    category: "produce",
    price: 160,
    unit: "200g",
    stock: "stock",
    image: bokChoyImage,
  },
  {
    id: 26,
    en: "Black Rice Vinegar",
    zh: "镇江香醋",
    category: "pantry",
    price: 330,
    unit: "500ml",
    stock: "stock",
    image: soySauceImage,
  },
  {
    id: 27,
    en: "Dried Shiitake Mushrooms",
    zh: "干香菇",
    category: "pantry",
    price: 870,
    unit: "200g",
    stock: "stock",
    image: seaweedImage,
  },
  {
    id: 28,
    en: "Frozen BBQ Pork Buns",
    zh: "叉烧包",
    category: "frozen",
    price: 590,
    unit: "6 buns",
    stock: "preorder",
    image: dumplingsImage,
  },
];

export const featuredProducts = products.slice(0, HOME_PRODUCT_LIMIT);
