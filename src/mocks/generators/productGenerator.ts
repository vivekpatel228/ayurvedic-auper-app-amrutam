/**
 * Deterministic Generator for 20,000 Ayurvedic Products
 */

import { PRNG } from './prng';
import {
  PRODUCT_CATEGORIES,
  AYURVEDIC_BRANDS,
  AYURVEDIC_HERBS,
  PRODUCT_PREFIXES,
  PRODUCT_SUFFIXES,
} from '../datasets/ayurvedicData';
import { calculateDiscountPrice } from '../../core/utils/currencyUtils';

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  subcategory: string;
  price: number;
  discount: number; // percentage
  finalPrice: number;
  rating: number;
  reviewCount: number;
  stock: number;
  tags: string[];
  ingredients: string[];
  benefits: string[];
  dosage: string;
  brand: string;
  createdAt: string;
}

const BENEFIT_TEMPLATES = [
  'Enhances vitality, stamina, and natural physical endurance',
  'Balances Vata, Pitta, and Kapha bio-energies',
  'Promotes deep restful sleep and mental calmness',
  'Strengthens digestive fire (Agni) and toxin elimination (Ama)',
  'Fortifies natural mucosal immunity and respiratory health',
  'Nourishes hair follicles and restores natural scalp vitality',
  'Improves skin luminosity and protects against environmental stress',
  'Supports healthy joint flexibility and muscle mobility',
];

const DOSAGE_TEMPLATES = [
  'Take 1-2 capsules daily with lukewarm water or milk after meals.',
  'Mix 1 teaspoon (3-5g) with warm water or organic honey before bedtime.',
  'Gently massage onto affected area or scalp in circular motions; leave overnight.',
  'Take 15-20ml mixed with an equal quantity of water twice daily after food.',
  'Brew 1 tea bag in 150ml boiling water for 3-5 minutes. Consume warm twice daily.',
];

export function generateProductById(index: number): Product {
  const prng = new PRNG(88000 + index);

  const brand = prng.choice(AYURVEDIC_BRANDS);
  const category = prng.choice(PRODUCT_CATEGORIES);
  const primaryHerb = prng.choice(AYURVEDIC_HERBS);
  const prefix = prng.choice(PRODUCT_PREFIXES);
  const suffix = prng.choice(PRODUCT_SUFFIXES);

  const name = `${prefix} ${primaryHerb} ${suffix}`;

  const price = prng.nextInt(6, 120) * 25; // ₹150 - ₹3000
  const discount = prng.boolean(0.65) ? prng.nextInt(5, 35) : 0;
  const finalPrice = calculateDiscountPrice(price, discount);

  const rating = parseFloat((prng.nextInt(38, 50) / 10).toFixed(1));
  const reviewCount = prng.nextInt(0, 3200);

  // 5% of products are out of stock
  const isOutOfStock = prng.boolean(0.05);
  const stock = isOutOfStock ? 0 : prng.nextInt(3, 250);

  const numHerbs = prng.nextInt(2, 4);
  const herbs = [primaryHerb, ...prng.sample(AYURVEDIC_HERBS, numHerbs - 1)];
  const ingredients = Array.from(new Set(herbs));

  const numBenefits = prng.nextInt(2, 4);
  const benefits = prng.sample(BENEFIT_TEMPLATES, numBenefits);

  const dosage = prng.choice(DOSAGE_TEMPLATES);

  const tags = [
    'Ayush Certified',
    prng.boolean(0.7) ? '100% Organic' : 'Classical Granthokta',
    prng.boolean(0.5) ? 'GMP Certified' : 'No Artificial Additives',
  ];
  if (discount >= 20) {
    tags.push('Special Offer');
  }

  const description = `${name} by ${brand} is an authentic Ayurvedic formulation crafted in accordance with classical Vedic texts. Enriched with ${ingredients.join(
    ', '
  )}, it provides targeted therapeutic benefits for ${category.toLowerCase()}. Standardized for consistent bioavailability and safe daily use.`;

  const AYURVEDIC_IMAGES = [
    'https://images.unsplash.com/photo-1608248597359-561da11a0077?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1617897903246-719242758050?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&auto=format&fit=crop&q=80',
  ];

  const image = AYURVEDIC_IMAGES[index % AYURVEDIC_IMAGES.length];

  return {
    id: `prod_${index + 1}`,
    name,
    description,
    image,
    category,
    subcategory: suffix,
    price,
    discount,
    finalPrice,
    rating,
    reviewCount,
    stock,
    tags,
    ingredients,
    benefits,
    dosage,
    brand,
    createdAt: new Date(2025, prng.nextInt(0, 11), prng.nextInt(1, 28)).toISOString(),
  };
}

let cachedProducts: Product[] | null = null;

export function generateAllProducts(count = 20000): Product[] {
  if (cachedProducts && cachedProducts.length === count) {
    return cachedProducts;
  }

  const products: Product[] = new Array(count);
  for (let i = 0; i < count; i++) {
    products[i] = generateProductById(i);
  }

  cachedProducts = products;
  return products;
}
