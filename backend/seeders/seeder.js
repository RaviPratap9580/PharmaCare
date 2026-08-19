import mongoose from 'mongoose';
import dotenv from 'dotenv';
import axios from 'axios';
import User from '../models/User.js';
import Medicine from '../models/Medicine.js';
import Doctor from '../models/Doctor.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import connectDB from '../config/db.js';

dotenv.config();
connectDB();

const importData = async () => {
  try {
    await Order.deleteMany();
    await Medicine.deleteMany();
    await User.deleteMany();
    await Doctor.deleteMany();
    await Coupon.deleteMany();

    // 1. Create Users
    const users = [
      {
        name: 'Admin User',
        email: 'admin@pharmeasy.com',
        password: 'password123',
        role: 'admin',
        isVerified: true,
      },
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        isVerified: true,
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        isVerified: true,
      }
    ];

    const createdUsers = await User.insertMany(users);
    const adminUser = createdUsers[0]._id;

    // 2. Insert Premium Static Medicines
    console.log('Generating premium medicines with realistic images...');
    
    const premiumMedicines = [
      {
        name: 'Paracetamol 500mg',
        manufacturer: 'PharmaCorp',
        category: 'Pain Relief',
        description: 'Used to treat mild to moderate pain and fever. Fast-acting formula.',
        usage: 'Take 1 pill every 6 hours as needed.',
        warnings: 'Do not exceed 4 pills in 24 hours. May cause liver damage if abused.',
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80',
        price: 50,
        discountPrice: 45,
        countInStock: 150,
        rating: 4.8,
        numReviews: 124,
        isFeatured: true,
        isPrescriptionRequired: false,
      },
      {
        name: 'Amoxicillin 250mg',
        manufacturer: 'Novamox Labs',
        category: 'Antibiotic',
        description: 'Treats a wide variety of bacterial infections. Effective and reliable.',
        usage: 'Take 1 capsule every 8 hours with water.',
        warnings: 'Complete the full course. May cause allergic reactions in sensitive individuals.',
        image: 'https://images.unsplash.com/photo-1577401239170-897942cb1614?auto=format&fit=crop&w=500&q=80',
        price: 120,
        discountPrice: 110,
        countInStock: 50,
        rating: 4.5,
        numReviews: 89,
        isFeatured: true,
        isPrescriptionRequired: true,
      },
      {
        name: 'Vitamin C Complex',
        manufacturer: 'HealthPlus',
        category: 'Supplement',
        description: 'Daily immunity booster packed with essential antioxidants and Vitamin C.',
        usage: 'Take 1 tablet daily with breakfast.',
        warnings: 'Safe for daily use. Store in a cool, dry place.',
        image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=500&q=80',
        price: 250,
        discountPrice: 199,
        countInStock: 300,
        rating: 4.9,
        numReviews: 312,
        isFeatured: true,
        isPrescriptionRequired: false,
      },
      {
        name: 'Cough & Cold Syrup',
        manufacturer: 'BreatheEasy',
        category: 'Cold & Cough',
        description: 'Non-drowsy formulation for quick relief from severe cough and throat irritation.',
        usage: '10ml three times a day.',
        warnings: 'Shake well before use. Do not drive if you feel dizzy.',
        image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=500&q=80',
        price: 145,
        discountPrice: 130,
        countInStock: 80,
        rating: 4.2,
        numReviews: 45,
        isFeatured: false,
        isPrescriptionRequired: false,
      },
      {
        name: 'Hydrocortisone Cream 1%',
        manufacturer: 'Dermacare',
        category: 'Skin Care',
        description: 'Topical steroid cream used to treat redness, swelling, and itching of the skin.',
        usage: 'Apply a thin layer to the affected area 2 times a day.',
        warnings: 'For external use only. Avoid contact with eyes.',
        image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=500&q=80',
        price: 85,
        discountPrice: 75,
        countInStock: 120,
        rating: 4.6,
        numReviews: 67,
        isFeatured: false,
        isPrescriptionRequired: false,
      },
      {
        name: 'Omega-3 Fish Oil',
        manufacturer: 'NatureLife',
        category: 'Supplement',
        description: 'Premium fish oil capsules for heart, joint, and brain health.',
        usage: 'Take 2 softgels daily with a meal.',
        warnings: 'Contains fish. Consult a doctor if pregnant.',
        image: 'https://images.unsplash.com/photo-1550572017-edb3df169720?auto=format&fit=crop&w=500&q=80',
        price: 499,
        discountPrice: 399,
        countInStock: 200,
        rating: 4.7,
        numReviews: 420,
        isFeatured: true,
        isPrescriptionRequired: false,
      }
    ];

    const insertedMedicines = await Medicine.insertMany(premiumMedicines);

    // 3. Create Doctors
    const specializations = ['Cardiologist', 'Dermatologist', 'Pediatrician', 'Neurologist', 'Orthopedic'];
    const doctors = Array.from({ length: 20 }).map((_, i) => ({
      name: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones'][i % 5]}`,
      specialization: specializations[i % 5],
      experience: Math.floor(Math.random() * 20) + 5,
      qualification: 'MBBS, MD',
      about: 'Experienced specialist dedicated to providing the best care.',
      image: `https://i.pravatar.cc/300?img=${i + 10}`,
      fees: Math.floor(Math.random() * 100) + 50,
      availability: [
        { day: 'Monday', slots: ['10:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
        { day: 'Wednesday', slots: ['10:00 AM - 01:00 PM'] }
      ],
      isFeatured: i < 5,
      rating: (Math.random() * 2 + 3).toFixed(1),
      numReviews: Math.floor(Math.random() * 100)
    }));

    await Doctor.insertMany(doctors);

    // 4. Create Coupons
    const coupons = [
      {
        code: 'HEALTH20',
        discountType: 'percentage',
        discountValue: 20,
        minOrderValue: 50,
        maxDiscountAmount: 20,
        expiryDate: new Date('2026-12-31'),
      },
      {
        code: 'FLAT10',
        discountType: 'flat',
        discountValue: 10,
        minOrderValue: 30,
        expiryDate: new Date('2026-12-31'),
      },
      {
        code: 'WELCOME30',
        discountType: 'percentage',
        discountValue: 30,
        minOrderValue: 0,
        maxDiscountAmount: 30,
        expiryDate: new Date('2026-12-31'),
      },
      {
        code: 'PHARMA15',
        discountType: 'percentage',
        discountValue: 15,
        minOrderValue: 40,
        maxDiscountAmount: 15,
        expiryDate: new Date('2026-12-31'),
      }
    ];

    await Coupon.insertMany(coupons);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();
