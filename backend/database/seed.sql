SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Roles
INSERT INTO roles (id, name, description) VALUES 
(1, 'admin', 'System Administrator with full access'),
(2, 'user', 'Standard customer account'),
(3, 'doctor', 'Medical professional account')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 2. Users (Password for all is 'password123' bcrypt hash)
INSERT INTO users (id, email, password_hash, status, role) VALUES 
(1, 'admin@pharmeasy.local', '$2a$10$tbv46y6EON3O5pT9VdI3HOKJmHw8J0y8k9N0CqW2Y1b4sA0w3uGhe', 'active', 'ADMIN'),
(2, 'john.doe@example.com', '$2a$10$tbv46y6EON3O5pT9VdI3HOKJmHw8J0y8k9N0CqW2Y1b4sA0w3uGhe', 'active', 'PATIENT'),
(3, 'jane.smith@example.com', '$2a$10$tbv46y6EON3O5pT9VdI3HOKJmHw8J0y8k9N0CqW2Y1b4sA0w3uGhe', 'active', 'PATIENT'),
(4, 'dr.who@example.com', '$2a$10$tbv46y6EON3O5pT9VdI3HOKJmHw8J0y8k9N0CqW2Y1b4sA0w3uGhe', 'active', 'DOCTOR');

-- 3. User Roles
INSERT INTO user_roles (user_id, role_id) VALUES 
(1, 1), -- Admin
(2, 2), -- User
(3, 2), -- User
(4, 3); -- Doctor

-- 4. Profiles
INSERT INTO profiles (user_id, full_name, phone, gender, dob, city, state) VALUES 
(1, 'Super Admin', '1234567890', 'other', '1990-01-01', 'Mumbai', 'Maharashtra'),
(2, 'John Doe', '9876543210', 'male', '1985-05-15', 'Delhi', 'Delhi'),
(3, 'Jane Smith', '9876543211', 'female', '1992-08-20', 'Bangalore', 'Karnataka'),
(4, 'Dr. Who', '9876543212', 'male', '1975-11-11', 'Pune', 'Maharashtra');

-- 5. Doctors
INSERT INTO doctors (id, name, specialization, experience_years, qualification, fee, rating, bio, featured, available_status) VALUES
(1, 'Dr. Sarah Smith', 'Cardiologist', 15, 'MBBS, MD', 1500.00, 4.9, 'Expert in heart conditions.', 1, 'available'),
(2, 'Dr. John Doe', 'Dermatologist', 8, 'MBBS, DDVL', 800.00, 4.7, 'Specialist in skin care.', 1, 'available'),
(3, 'Dr. Emily Chen', 'Pediatrician', 12, 'MBBS, MD', 1000.00, 4.8, 'Child specialist.', 0, 'on_leave'),
(4, 'Dr. Michael Brown', 'Neurologist', 20, 'MBBS, DM', 2000.00, 4.9, 'Neuro expert.', 1, 'available'),
(5, 'Dr. Alice Green', 'Orthopedic', 10, 'MBBS, MS', 1200.00, 4.6, 'Bone and joint specialist.', 0, 'available');

-- 6. Medicines (Sample of 30 with unique images by category)
INSERT INTO medicines (id, name, slug, brand, category, dosage, description, price, discount_price, stock_qty, prescription_required, featured, image_url) VALUES
(1, 'Paracetamol 500mg', 'paracetamol-500mg', 'Crocin', 'Fever', '500mg', 'Used to treat mild to moderate pain and fever.', 50.00, 45.00, 1000, 0, 1, 'https://images.unsplash.com/photo-1587854692152-cbe660dbde9f?w=400&h=300&fit=crop&q=80'),
(2, 'Amoxicillin 250mg', 'amoxicillin-250mg', 'Novamox', 'Antibiotic', '250mg', 'Treats bacterial infections.', 120.00, 110.00, 500, 1, 1, 'https://images.unsplash.com/photo-1631549916768-17de9002f1ef?w=400&h=300&fit=crop&q=80'),
(3, 'Vitamin C 500mg', 'vitamin-c-500mg', 'Limcee', 'Supplement', '500mg', 'Immunity booster.', 80.00, 75.00, 2000, 0, 1, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80'),
(4, 'Cetirizine 10mg', 'cetirizine-10mg', 'Cetzine', 'Allergy', '10mg', 'Used for allergy relief.', 40.00, 35.00, 800, 0, 0, 'https://images.unsplash.com/photo-1550831107-1553da8c8464?w=400&h=300&fit=crop&q=80'),
(5, 'Omeprazole 20mg', 'omeprazole-20mg', 'Omez', 'Acidity', '20mg', 'Used for acid reflux.', 60.00, 55.00, 600, 1, 0, 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80'),
(6, 'Ibuprofen 400mg', 'ibuprofen-400mg', 'Brufen', 'Pain Relief', '400mg', 'Painkiller and anti-inflammatory.', 45.00, 40.00, 1200, 0, 1, 'https://images.unsplash.com/photo-1552858152-72186213dba7?w=400&h=300&fit=crop&q=80'),
(7, 'Azithromycin 500mg', 'azithromycin-500mg', 'Azee', 'Antibiotic', '500mg', 'Macrolide antibiotic.', 150.00, 140.00, 300, 1, 0, 'https://images.unsplash.com/photo-1631549916768-17de9002f1ef?w=400&h=300&fit=crop&q=80'),
(8, 'Metformin 500mg', 'metformin-500mg', 'Glycomet', 'Diabetes', '500mg', 'Controls blood sugar levels.', 70.00, 65.00, 1500, 1, 1, 'https://images.unsplash.com/photo-1576091160550-112173e7f89e?w=400&h=300&fit=crop&q=80'),
(9, 'Aspirin 75mg', 'aspirin-75mg', 'Ecosprin', 'Heart', '75mg', 'Blood thinner.', 25.00, 22.00, 2500, 1, 0, 'https://images.unsplash.com/photo-1555318186-ed0aed40b2b0?w=400&h=300&fit=crop&q=80'),
(10, 'Multivitamin', 'multivitamin', 'Supradyn', 'Supplement', '1 tablet', 'Daily essential vitamins.', 110.00, 100.00, 800, 0, 1, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80'),
(11, 'Dolo 650mg', 'dolo-650mg', 'Micro Labs', 'Fever', '650mg', 'Pain and fever relief.', 30.00, 25.00, 2000, 0, 1, 'https://images.unsplash.com/photo-1587854692152-cbe660dbde9f?w=400&h=300&fit=crop&q=80'),
(12, 'Pan 40mg', 'pan-40mg', 'Alkem', 'Acidity', '40mg', 'Treats acidity and ulcers.', 130.00, 115.00, 1000, 1, 1, 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80'),
(13, 'Allegra 120mg', 'allegra-120mg', 'Sanofi', 'Allergy', '120mg', 'Non-drowsy allergy relief.', 180.00, 160.00, 600, 0, 1, 'https://images.unsplash.com/photo-1550831107-1553da8c8464?w=400&h=300&fit=crop&q=80'),
(14, 'Augmentin 625mg', 'augmentin-625mg', 'GSK', 'Antibiotic', '625mg', 'Penicillin antibiotic.', 200.00, 185.00, 400, 1, 1, 'https://images.unsplash.com/photo-1631549916768-17de9002f1ef?w=400&h=300&fit=crop&q=80'),
(15, 'Shelcal 500mg', 'shelcal-500mg', 'Torrent', 'Supplement', '500mg', 'Calcium supplement.', 110.00, 95.00, 1500, 0, 1, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80'),
(16, 'Thyronom 50mcg', 'thyronom-50mcg', 'Abbott', 'Hormones', '50mcg', 'Hypothyroidism treatment.', 120.00, 110.00, 800, 1, 0, 'https://images.unsplash.com/photo-1576091160550-112173e7f89e?w=400&h=300&fit=crop&q=80'),
(17, 'Amlokind 5mg', 'amlokind-5mg', 'Mankind', 'Heart', '5mg', 'Blood pressure control.', 40.00, 32.00, 1200, 1, 1, 'https://images.unsplash.com/photo-1555318186-ed0aed40b2b0?w=400&h=300&fit=crop&q=80'),
(18, 'Glimisave M2', 'glimisave-m2', 'Eris', 'Diabetes', '2mg', 'Anti-diabetic medicine.', 160.00, 145.00, 700, 1, 1, 'https://images.unsplash.com/photo-1576091160550-112173e7f89e?w=400&h=300&fit=crop&q=80'),
(19, 'B complex', 'b-complex', 'Zandu', 'Supplement', '1 cap', 'Vitamin B complex.', 55.00, 50.00, 3000, 0, 1, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80'),
(20, 'Betadine 2%', 'betadine-2', 'Win-Medicare', 'First Aid', '15g', 'Antiseptic ointment.', 85.00, 80.00, 1000, 0, 0, 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80'),
(21, 'Volini Spray', 'volini-spray', 'Sun Pharma', 'Pain Relief', '40g', 'Pain relief spray.', 140.00, 125.00, 1500, 0, 1, 'https://images.unsplash.com/photo-1552858152-72186213dba7?w=400&h=300&fit=crop&q=80'),
(22, 'Vicks VapoRub', 'vicks-vaporub', 'P&G', 'Cold', '50g', 'Cold and cough relief.', 90.00, 85.00, 2000, 0, 1, 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80'),
(23, 'Moov Cream', 'moov-cream', 'Reckitt', 'Pain Relief', '50g', 'Ayurvedic pain relief.', 120.00, 110.00, 1500, 0, 1, 'https://images.unsplash.com/photo-1552858152-72186213dba7?w=400&h=300&fit=crop&q=80'),
(24, 'Eno Regular', 'eno-regular', 'GSK', 'Acidity', '100g', 'Fast antacid.', 65.00, 60.00, 2500, 0, 1, 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80'),
(25, 'Zincovit', 'zincovit', 'Apex', 'Supplement', '1 tablet', 'Multivitamin & Zinc.', 105.00, 95.00, 1800, 0, 1, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=300&fit=crop&q=80'),
(26, 'Crocin Advance', 'crocin-advance', 'GSK', 'Fever', '500mg', 'Fast pain relief.', 20.00, 18.00, 3000, 0, 1, 'https://images.unsplash.com/photo-1587854692152-cbe660dbde9f?w=400&h=300&fit=crop&q=80'),
(27, 'Gelusil MPS', 'gelusil-mps', 'Pfizer', 'Acidity', '200ml', 'Antacid liquid.', 125.00, 115.00, 1000, 0, 1, 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80'),
(28, 'Otrivin', 'otrivin', 'GSK', 'Cold', '10ml', 'Nasal spray.', 90.00, 80.00, 1500, 0, 1, 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80'),
(29, 'Digene', 'digene', 'Abbott', 'Acidity', '200ml', 'Antacid gel.', 135.00, 125.00, 1200, 0, 1, 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&h=300&fit=crop&q=80'),
(30, 'Soframycin', 'soframycin', 'Sanofi', 'First Aid', '30g', 'Skin cream.', 50.00, 45.00, 2000, 0, 1, 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=400&h=300&fit=crop&q=80');

-- 7. Coupons
INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, usage_limit, expiry_date, active) VALUES
('HEALTH20', 'percent', 20.00, 500.00, 200.00, 1000, '2026-12-31 23:59:59', 1),
('FLAT10', 'flat', 100.00, 1000.00, 100.00, 500, '2026-12-31 23:59:59', 1),
('WELCOME30', 'percent', 30.00, 0.00, 150.00, 10000, '2026-12-31 23:59:59', 1),
('PHARMA15', 'percent', 15.00, 300.00, 100.00, 2000, '2026-12-31 23:59:59', 1);

-- 8. Demo Orders
INSERT INTO orders (id, user_id, order_number, subtotal, discount, tax, delivery_fee, total, payment_status, order_status, shipping_address) VALUES
(1, 2, 'ORD-1001', 200.00, 20.00, 10.00, 50.00, 240.00, 'paid', 'delivered', '{"line1":"123 Main St","city":"Delhi","state":"Delhi","zip":"110001"}'),
(2, 3, 'ORD-1002', 450.00, 0.00, 22.50, 0.00, 472.50, 'pending', 'placed', '{"line1":"456 MG Road","city":"Bangalore","state":"Karnataka","zip":"560001"}');

-- 9. Demo Order Items
INSERT INTO order_items (order_id, medicine_id, quantity, unit_price, total_price) VALUES
(1, 1, 2, 45.00, 90.00),
(1, 3, 1, 110.00, 110.00),
(2, 2, 3, 150.00, 450.00);

-- 10. Demo Prescriptions
INSERT INTO prescriptions (id, user_id, file_url, status) VALUES
(1, 2, 'https://example.com/prescriptions/rx1.pdf', 'approved'),
(2, 3, 'https://example.com/prescriptions/rx2.jpg', 'pending');

SET FOREIGN_KEY_CHECKS = 1;
