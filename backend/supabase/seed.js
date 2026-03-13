/**
 * ============================================================
 * AgriMarket Cameroun — Seed Script
 * Inserts a demo seller + 34 realistic products
 * ============================================================
 *
 * Usage:  node backend/supabase/seed.js
 * Requires: backend/.env with valid Supabase credentials
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load .env from backend/
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// ── Demo Seller ──────────────────────────────────────────────
const DEMO_SELLER = {
  email: 'vendeur@agrimarket.cm',
  password: 'AgriMarket2026!',
  full_name: 'Jean-Pierre Nkoulou',
  phone: '+237 699 123 456',
  location: 'Douala, Cameroun',
};

const DEMO_SELLER_2 = {
  email: 'marie@agrimarket.cm',
  password: 'AgriMarket2026!',
  full_name: 'Marie Fotso',
  phone: '+237 677 456 789',
  location: 'Yaoundé, Cameroun',
};

// ── Products per category slug ───────────────────────────────
const PRODUCTS_BY_CATEGORY = {
  'arbres-fruitiers': [
    {
      name: 'Manguier Greffé (Kent)',
      description: 'Manguier greffé variété Kent, production dès la 2e année. Fruits sucrés et juteux, idéal pour le climat tropical camerounais. Hauteur actuelle : 80 cm.',
      price: 5000,
      unit: 'plant',
      stock_qty: 45,
      image_url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&h=400&fit=crop',
    },
    {
      name: 'Avocatier Hass',
      description: 'Avocatier variété Hass greffé, production à partir de 3 ans. Fruits à peau rugueuse et chair crémeuse. Adapté aux régions du Centre et Littoral.',
      price: 4500,
      unit: 'plant',
      stock_qty: 30,
      image_url: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600&h=400&fit=crop',
    },
    {
      name: 'Papayer Solo',
      description: 'Plants de papayer Solo, variété naine et très productive. Fruits allongés, chair orange sucrée. Première récolte dès 8 mois après plantation.',
      price: 2000,
      unit: 'plant',
      stock_qty: 80,
      image_url: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=600&h=400&fit=crop',
    },
    {
      name: 'Citronnier Meyer',
      description: 'Citronnier Meyer en pot, fruit entre le citron et la mandarine. Très parfumé, idéal pour cuisine et boissons. Supporte bien la chaleur.',
      price: 3500,
      unit: 'plant',
      stock_qty: 25,
      image_url: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=600&h=400&fit=crop',
    },
    {
      name: 'Oranger Valencia',
      description: 'Oranger Valencia greffé, variété très juteuse pour jus d\'orange frais. Production abondante en saison sèche. Hauteur actuelle : 60 cm.',
      price: 4000,
      unit: 'plant',
      stock_qty: 35,
      image_url: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=600&h=400&fit=crop',
    },
  ],

  'semences': [
    {
      name: 'Semences de Maïs (IRAD)',
      description: 'Semences de maïs améliorées IRAD, cycle court de 90 jours. Rendement élevé de 4-6 tonnes/ha. Sachet de 5 kg traité contre les insectes.',
      price: 3500,
      unit: 'sachet 5kg',
      stock_qty: 200,
      image_url: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600&h=400&fit=crop',
    },
    {
      name: 'Semences de Tomate Roma',
      description: 'Graines de tomate Roma VF, très productive et résistante au flétrissement. Idéale pour sauce tomate. Sachet de 50g soit environ 500 graines.',
      price: 2500,
      unit: 'sachet 50g',
      stock_qty: 150,
      image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadce55?w=600&h=400&fit=crop',
    },
    {
      name: 'Semences de Piment Habanero',
      description: 'Graines de piment habanero camerounais, très piquant et aromatique. Utilisé dans le ndolé, eru et condiments locaux. Sachet de 20g.',
      price: 1500,
      unit: 'sachet 20g',
      stock_qty: 120,
      image_url: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600&h=400&fit=crop',
    },
    {
      name: 'Semences de Haricot Rouge',
      description: 'Haricot rouge local riche en protéines, cycle de 75 jours. Excellente association avec le maïs. Sac de 2 kg prêt à semer.',
      price: 2000,
      unit: 'sac 2kg',
      stock_qty: 100,
      image_url: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=600&h=400&fit=crop',
    },
  ],

  'provende': [
    {
      name: 'Provende Poulets de Chair',
      description: 'Aliment complet pour poulets de chair (démarrage 0-4 semaines). Formule enrichie en protéines et vitamines. Sac de 50 kg.',
      price: 18000,
      unit: 'sac 50kg',
      stock_qty: 60,
      image_url: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=600&h=400&fit=crop',
    },
    {
      name: 'Tourteau de Soja',
      description: 'Tourteau de soja déshuilé, source de protéines (44%) pour alimentation animale. Idéal en complément pour volailles et porcs. Sac de 25 kg.',
      price: 12000,
      unit: 'sac 25kg',
      stock_qty: 40,
      image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&h=400&fit=crop',
    },
    {
      name: 'Concentré pour Bétail',
      description: 'Concentré minéral vitaminé (CMV) pour bovins. Stimule la croissance et la production laitière. Sac de 25 kg pour environ 2 mois.',
      price: 15000,
      unit: 'sac 25kg',
      stock_qty: 35,
      image_url: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=600&h=400&fit=crop',
    },
    {
      name: 'Provende Pondeuses',
      description: 'Aliment complet pour poules pondeuses. Riche en calcium pour des coquilles solides. Améliore le taux de ponte. Sac de 50 kg.',
      price: 17000,
      unit: 'sac 50kg',
      stock_qty: 50,
      image_url: 'https://images.unsplash.com/photo-1569288063643-5d29ad64df09?w=600&h=400&fit=crop',
    },
  ],

  'betes-a-consommer': [
    {
      name: 'Poulet de Chair (Vif)',
      description: 'Poulet de chair élevé en plein air, nourri au maïs local. Poids moyen 2-2,5 kg. Livraison vivante possible sur Douala.',
      price: 3500,
      unit: 'pièce',
      stock_qty: 100,
      image_url: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=600&h=400&fit=crop',
    },
    {
      name: 'Chèvre Naine du Cameroun',
      description: 'Chèvre naine locale, rustique et résistante. Idéale pour l\'élevage familial ou la consommation. Poids : 15-20 kg.',
      price: 25000,
      unit: 'tête',
      stock_qty: 12,
      image_url: 'https://images.unsplash.com/photo-1524024973431-3c3e5765e94c?w=600&h=400&fit=crop',
    },
    {
      name: 'Porc Local (35-40 kg)',
      description: 'Porc local élevé en semi-liberté, alimentation naturelle. Poids vif 35-40 kg. Chair ferme et savoureuse, parfait pour les grillades.',
      price: 45000,
      unit: 'tête',
      stock_qty: 8,
      image_url: 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?w=600&h=400&fit=crop',
    },
    {
      name: 'Canard de Barbarie',
      description: 'Canard de Barbarie mâle, 3-4 kg, élevé localement. Chair maigre et goûteuse, apprécié pour le rôti et les fêtes.',
      price: 5000,
      unit: 'pièce',
      stock_qty: 30,
      image_url: 'https://images.unsplash.com/photo-1459682687441-7761439a709d?w=600&h=400&fit=crop',
    },
  ],

  'legumes': [
    {
      name: 'Tomates Fraîches (Cagette)',
      description: 'Tomates fraîches du marché de Foumbot, fermes et mûres à point. Variété locale très parfumée. Cagette de 15 kg.',
      price: 8000,
      unit: 'cagette 15kg',
      stock_qty: 50,
      image_url: 'https://images.unsplash.com/photo-1546470427-0d4db154ceb8?w=600&h=400&fit=crop',
    },
    {
      name: 'Oignons Rouges (Sac)',
      description: 'Oignons rouges du Nord Cameroun, saveur douce et piquante. Ingrédient de base de la cuisine camerounaise. Sac de 25 kg.',
      price: 12000,
      unit: 'sac 25kg',
      stock_qty: 40,
      image_url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&h=400&fit=crop',
    },
    {
      name: 'Piment Vert Frais',
      description: 'Piment vert frais de type « piment pays », moyennement piquant. Utilisé dans toutes les sauces camerounaises. Tas de 1 kg.',
      price: 1000,
      unit: 'kg',
      stock_qty: 80,
      image_url: 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=600&h=400&fit=crop',
    },
    {
      name: 'Gombo Frais',
      description: 'Gombo frais et tendre, récolté le matin. Ingrédient essentiel de la sauce gombo et du « miondo ». Paquet de 1 kg.',
      price: 800,
      unit: 'kg',
      stock_qty: 70,
      image_url: 'https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?w=600&h=400&fit=crop',
    },
    {
      name: 'Concombre Local',
      description: 'Concombres frais et croquants, cultivés sans pesticides à Mfou. Parfaits en salade ou en jus détox. Lot de 5 pièces.',
      price: 500,
      unit: 'lot de 5',
      stock_qty: 100,
      image_url: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=600&h=400&fit=crop',
    },
  ],

  'tubercules': [
    {
      name: 'Manioc Frais (Bâton)',
      description: 'Manioc frais variété locale, tubéreux et riche en amidon. Base du « miondo », « bobolo » et du « gari ». Sac de 25 kg.',
      price: 5000,
      unit: 'sac 25kg',
      stock_qty: 60,
      image_url: 'https://images.unsplash.com/photo-1599639668273-1e4e218c8727?w=600&h=400&fit=crop',
    },
    {
      name: 'Igname Blanche',
      description: 'Igname blanche du Nord-Ouest, chair farineuse et douce. Excellente bouillie, frite ou pilée. Pièce de 2-3 kg.',
      price: 1500,
      unit: 'pièce',
      stock_qty: 80,
      image_url: 'https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=600&h=400&fit=crop',
    },
    {
      name: 'Patate Douce Orange',
      description: 'Patate douce à chair orange, riche en vitamine A. Cultivée dans la région de l\'Ouest. Idéale bouillie ou en purée. Tas de 5 kg.',
      price: 2000,
      unit: 'tas 5kg',
      stock_qty: 65,
      image_url: 'https://images.unsplash.com/photo-1596097635121-14b63a7a1b23?w=600&h=400&fit=crop',
    },
    {
      name: 'Macabo (Taro)',
      description: 'Macabo blanc de qualité supérieure, base du fameux « taro sauce jaune ». Texture fondante après cuisson. Sac de 10 kg.',
      price: 4000,
      unit: 'sac 10kg',
      stock_qty: 45,
      image_url: 'https://images.unsplash.com/photo-1635774855317-edf3ee4463db?w=600&h=400&fit=crop',
    },
  ],

  'epices': [
    {
      name: 'Poivre Blanc de Penja (IGP)',
      description: 'Authentique poivre blanc de Penja, indication géographique protégée. Arôme unique et puissant, apprécié par les grands chefs. Sachet de 250 g.',
      price: 5000,
      unit: 'sachet 250g',
      stock_qty: 50,
      image_url: 'https://images.unsplash.com/photo-1599909533601-aa23d7b0eaef?w=600&h=400&fit=crop',
    },
    {
      name: 'Gingembre Frais',
      description: 'Gingembre frais du Cameroun, racines charnues et très aromatiques. Utilisé en cuisine, tisane et jus de gingembre. Tas de 1 kg.',
      price: 1500,
      unit: 'kg',
      stock_qty: 90,
      image_url: 'https://images.unsplash.com/photo-1615485500710-aa71030dc6e7?w=600&h=400&fit=crop',
    },
    {
      name: 'Curcuma Moulu',
      description: 'Curcuma moulu localement, couleur dorée intense. Épice anti-inflammatoire utilisée en cuisine et en médecine traditionnelle. Sachet de 200 g.',
      price: 1200,
      unit: 'sachet 200g',
      stock_qty: 70,
      image_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&h=400&fit=crop',
    },
    {
      name: 'Ail Frais (Tresse)',
      description: 'Ail frais en tresse de 12 têtes, cultivé dans l\'Adamaoua. Saveur piquante prononcée, indispensable en cuisine camerounaise.',
      price: 2000,
      unit: 'tresse 12 têtes',
      stock_qty: 55,
      image_url: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2571?w=600&h=400&fit=crop',
    },
  ],

  'produits-laitiers': [
    {
      name: 'Lait Frais de Vache',
      description: 'Lait frais entier de vache, provenant de l\'élevage peul de l\'Adamaoua. Non pasteurisé, à consommer rapidement. Bidon de 5 litres.',
      price: 3000,
      unit: 'bidon 5L',
      stock_qty: 20,
      image_url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&h=400&fit=crop',
    },
    {
      name: 'Yaourt Nature Artisanal',
      description: 'Yaourt nature fait maison à partir de lait frais local. Onctueux et légèrement acidulé. Lot de 6 pots de 200 ml.',
      price: 2500,
      unit: 'lot 6 pots',
      stock_qty: 30,
      image_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&h=400&fit=crop',
    },
    {
      name: 'Wagashi (Fromage Peul)',
      description: 'Fromage blanc traditionnel peul « wagashi », fait à base de lait caillé. Riche en protéines, peut se griller ou se frire. Lot de 6 pièces.',
      price: 2000,
      unit: 'lot 6 pièces',
      stock_qty: 25,
      image_url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=600&h=400&fit=crop',
    },
    {
      name: 'Beurre de Vache Artisanal',
      description: 'Beurre de vache artisanal non salé, fabriqué traditionnellement. Saveur riche et crémeuse. Pot de 500 g conservé au frais.',
      price: 3500,
      unit: 'pot 500g',
      stock_qty: 15,
      image_url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&h=400&fit=crop',
    },
  ],
};

// ── Helpers ───────────────────────────────────────────────────
async function getOrCreateSeller(seller) {
  // Check if user already exists
  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  const existing = existingUsers?.users?.find(u => u.email === seller.email);

  if (existing) {
    console.log(`  ✓ Seller "${seller.full_name}" already exists (${existing.id})`);
    return existing.id;
  }

  // Create auth user
  const { data, error } = await supabase.auth.admin.createUser({
    email: seller.email,
    password: seller.password,
    email_confirm: true,
    user_metadata: { full_name: seller.full_name },
  });

  if (error) throw new Error(`Failed to create seller ${seller.email}: ${error.message}`);

  const userId = data.user.id;
  console.log(`  ✓ Created seller "${seller.full_name}" (${userId})`);

  // Create profile
  const { error: profileError } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: seller.full_name,
    role: 'seller',
    phone: seller.phone,
    location: seller.location,
  });

  if (profileError) throw new Error(`Failed to create profile: ${profileError.message}`);
  console.log(`  ✓ Profile created for "${seller.full_name}"`);

  return userId;
}

async function getCategoryMap() {
  const { data, error } = await supabase.from('categories').select('id, slug');
  if (error) throw new Error(`Failed to fetch categories: ${error.message}`);
  const map = {};
  data.forEach(c => { map[c.slug] = c.id; });
  return map;
}

// ── Main ─────────────────────────────────────────────────────
async function seed() {
  console.log('\n🌱 AgriMarket Cameroun — Seeding database...\n');

  // 1. Create demo sellers
  console.log('👤 Creating sellers...');
  const sellerId1 = await getOrCreateSeller(DEMO_SELLER);
  const sellerId2 = await getOrCreateSeller(DEMO_SELLER_2);
  const sellers = [sellerId1, sellerId2];

  // 2. Fetch category slugs → UUIDs
  console.log('\n📂 Fetching categories...');
  const categoryMap = await getCategoryMap();
  const categorySlugs = Object.keys(categoryMap);
  console.log(`  ✓ Found ${categorySlugs.length} categories: ${categorySlugs.join(', ')}`);

  if (categorySlugs.length === 0) {
    console.error('\n❌ No categories found! Run schema.sql first to create categories.');
    process.exit(1);
  }

  // 3. Insert products
  console.log('\n📦 Inserting products...');
  let insertedCount = 0;

  for (const [slug, products] of Object.entries(PRODUCTS_BY_CATEGORY)) {
    const categoryId = categoryMap[slug];
    if (!categoryId) {
      console.warn(`  ⚠ Category "${slug}" not found in DB — skipping ${products.length} products`);
      continue;
    }

    for (const product of products) {
      // Alternate between sellers
      const sellerId = sellers[insertedCount % sellers.length];

      const { error } = await supabase.from('products').insert({
        seller_id: sellerId,
        category_id: categoryId,
        name: product.name,
        description: product.description,
        price: product.price,
        unit: product.unit,
        stock_qty: product.stock_qty,
        image_url: product.image_url,
        is_active: true,
      });

      if (error) {
        console.error(`  ✗ Failed to insert "${product.name}": ${error.message}`);
      } else {
        insertedCount++;
        console.log(`  ✓ [${slug}] ${product.name} — ${product.price.toLocaleString()} FCFA`);
      }
    }
  }

  console.log(`\n✅ Seed complete! ${insertedCount} products inserted.\n`);
  console.log('📧 Demo accounts:');
  console.log(`   Vendeur 1: ${DEMO_SELLER.email} / ${DEMO_SELLER.password}`);
  console.log(`   Vendeur 2: ${DEMO_SELLER_2.email} / ${DEMO_SELLER_2.password}`);
  console.log('');
}

seed().catch((err) => {
  console.error('\n❌ Seed failed:', err.message);
  process.exit(1);
});
