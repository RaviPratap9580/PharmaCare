// Backend medicine image mapping
const medicineImageMap = {
  'Paracetamol': 'https://images.unsplash.com/photo-1587854692152-cbe660dbde9f?w=400&h=300&fit=crop&q=80',
  'Dolo': 'https://images.unsplash.com/photo-1587854692152-cbe660dbde9f?w=400&h=300&fit=crop&q=80',
  'Crocin': 'https://images.unsplash.com/photo-1587854692152-cbe660dbde9f?w=400&h=300&fit=crop&q=80',
  'Amoxicillin': 'https://images.unsplash.com/photo-1631549916768-17de9002f1ef?w=400&h=300&fit=crop&q=80',
  'Azithromycin': 'https://images.unsplash.com/photo-1631549916768-17de9002f1ef?w=400&h=300&fit=crop&q=80',
  'Augmentin': 'https://images.unsplash.com/photo-1631549916768-17de9002f1ef?w=400&h=300&fit=crop&q=80',
  'Vitamin C': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80',
  'Multivitamin': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80',
  'Zincovit': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80',
  'B complex': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80',
  'Shelcal': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80',
  'Cetirizine': 'https://images.unsplash.com/photo-1550831107-1553da8c8464?w=400&h=300&fit=crop&q=80',
  'Allegra': 'https://images.unsplash.com/photo-1550831107-1553da8c8464?w=400&h=300&fit=crop&q=80',
  'Omeprazole': 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80',
  'Pan': 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80',
  'Eno': 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80',
  'Gelusil': 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80',
  'Digene': 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80',
  'Ibuprofen': 'https://images.unsplash.com/photo-1552858152-72186213dba7?w=400&h=300&fit=crop&q=80',
  'Brufen': 'https://images.unsplash.com/photo-1552858152-72186213dba7?w=400&h=300&fit=crop&q=80',
  'Volini': 'https://images.unsplash.com/photo-1552858152-72186213dba7?w=400&h=300&fit=crop&q=80',
  'Moov': 'https://images.unsplash.com/photo-1552858152-72186213dba7?w=400&h=300&fit=crop&q=80',
  'Metformin': 'https://images.unsplash.com/photo-1576091160550-112173e7f89e?w=400&h=300&fit=crop&q=80',
  'Glimisave': 'https://images.unsplash.com/photo-1576091160550-112173e7f89e?w=400&h=300&fit=crop&q=80',
  'Aspirin': 'https://images.unsplash.com/photo-1555318186-ed0aed40b2b0?w=400&h=300&fit=crop&q=80',
  'Ecosprin': 'https://images.unsplash.com/photo-1555318186-ed0aed40b2b0?w=400&h=300&fit=crop&q=80',
  'Amlokind': 'https://images.unsplash.com/photo-1555318186-ed0aed40b2b0?w=400&h=300&fit=crop&q=80',
  'Thyronom': 'https://images.unsplash.com/photo-1576091160550-112173e7f89e?w=400&h=300&fit=crop&q=80',
  'Betadine': 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80',
  'Vicks': 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80',
  'Otrivin': 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80',
  'Soframycin': 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80',
};

const categoryImageMap = {
  'Fever': 'https://images.unsplash.com/photo-1587854692152-cbe660dbde9f?w=400&h=300&fit=crop&q=80',
  'Antibiotic': 'https://images.unsplash.com/photo-1631549916768-17de9002f1ef?w=400&h=300&fit=crop&q=80',
  'Supplement': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80',
  'Allergy': 'https://images.unsplash.com/photo-1550831107-1553da8c8464?w=400&h=300&fit=crop&q=80',
  'Acidity': 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80',
  'Pain Relief': 'https://images.unsplash.com/photo-1552858152-72186213dba7?w=400&h=300&fit=crop&q=80',
  'Diabetes': 'https://images.unsplash.com/photo-1576091160550-112173e7f89e?w=400&h=300&fit=crop&q=80',
  'Heart': 'https://images.unsplash.com/photo-1555318186-ed0aed40b2b0?w=400&h=300&fit=crop&q=80',
  'Hormones': 'https://images.unsplash.com/photo-1576091160550-112173e7f89e?w=400&h=300&fit=crop&q=80',
  'First Aid': 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80',
  'Cold': 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80',
};

/**
 * Get appropriate image URL for a medicine based on name and category
 * @param {string} name - Medicine name
 * @param {string} brand - Medicine brand
 * @param {string} category - Medicine category
 * @returns {string} Image URL
 */
export const getMedicineImageUrl = (name, brand, category) => {
  if (!name) return categoryImageMap['Supplement'];

  // Try exact name match
  if (medicineImageMap[name]) {
    return medicineImageMap[name];
  }

  // Try brand match
  if (brand && medicineImageMap[brand]) {
    return medicineImageMap[brand];
  }

  // Try partial name match
  const nameLower = name.toLowerCase();
  for (const [key, value] of Object.entries(medicineImageMap)) {
    if (nameLower.includes(key.toLowerCase())) {
      return value;
    }
  }

  // Fall back to category
  if (category && categoryImageMap[category]) {
    return categoryImageMap[category];
  }

  return categoryImageMap['Supplement'];
};
