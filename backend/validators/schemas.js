import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    email: z.string().trim().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian phone number'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    phone: z.string().optional(),
  }),
});

export const addReviewSchema = z.object({
  body: z.object({
    rating: z.number().min(1).max(5),
    comment: z.string().min(3),
  }),
});

export const symptomAnalyzerSchema = z.object({
  body: z.object({
    age: z.preprocess((val) => Number(val), z.number().int().positive('Age must be a valid positive number')),
    gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']),
    symptoms: z.string().trim().min(3, 'Please describe your symptoms'),
    duration: z.string().trim().min(1, 'Please provide the symptom duration'),
    existingConditions: z.string().trim().optional(),
  }),
});

export const diseasePredictSchema = z.object({
  body: z.object({
    age: z.preprocess((val) => Number(val), z.number().int().positive('Age must be a valid positive number')),
    gender: z.preprocess((val) => {
      if (typeof val !== 'string') return val;
      return String(val).trim().toLowerCase();
    }, z.enum(['male', 'female', 'other', 'prefer_not_to_say'])),
    symptoms: z.string().trim().min(3, 'Symptoms must be at least 3 characters'),
  }),
});

export const orderSchema = z.object({
  body: z.object({
    orderItems: z.array(
      z.object({
        name: z.string(),
        qty: z.number(),
        image: z.string(),
        price: z.number(),
        medicine: z.string(),
      })
    ).min(1, 'No order items'),
    shippingAddress: z.object({
      address: z.string(),
      city: z.string(),
      postalCode: z.string(),
      country: z.string(),
    }),
    paymentMethod: z.string(),
    itemsPrice: z.number(),
    taxPrice: z.number(),
    shippingPrice: z.number(),
    totalPrice: z.number(),
  }),
});
