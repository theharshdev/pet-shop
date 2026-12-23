export type PetCategory = "dogs" | "cats" | "hamsters";

export type ProductType =
  | "nutrition"
  | "beds-habitats"
  | "toys"
  | "accessories"
  | "grooming";

export type UserRole = "user" | "admin";

export type OrderStatus =
  | "Confirmed"
  | "Packed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: PetCategory;
  type: ProductType;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  badge?: string;
  featured: boolean;
  inStock: boolean;
  variants: string[];
  description: string;
  highlights: string[];
  materialsOrIngredients: string;
  careInstructions: string;
  dimensions: string;
}

export interface JournalPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: PetCategory | "general";
  author: string;
  coverImage: string;
  readTime: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompanionPet {
  id: string;
  name: string;
  species: PetCategory;
  breed: string;
  age: string;
  gender: "Male" | "Female";
  fee: number;
  temperament: string[];
  vaccinated: boolean;
  image: string;
  summary: string;
  idealHome: string;
  location: string;
}

export interface ServicePackage {
  id: string;
  title: string;
  species: string;
  duration: string;
  price: number;
  summary: string;
  features: string[];
  popular?: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  category: PetCategory;
  image: string;
  variant: string;
  price: number;
  quantity: number;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pinCode: string;
  role: UserRole;
  paymentMode: "UPI";
  upiId?: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<UserRecord, "passwordHash" | "passwordSalt">;

export interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  userId?: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMode: "UPI";
  upiRef?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoCode?: string;
  status: OrderStatus;
}

export interface AppointmentRecord {
  id: string;
  createdAt: string;
  serviceId: string;
  serviceTitle: string;
  petName: string;
  species: PetCategory;
  ownerName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  notes?: string;
  status: "Scheduled" | "Completed" | "Cancelled";
}

export interface InquiryRecord {
  id: string;
  createdAt: string;
  kind: "contact" | "adoption";
  name: string;
  email: string;
  phone?: string;
  petName?: string;
  subject: string;
  message: string;
  status: "Received" | "Replied" | "Resolved";
}

export interface NewsletterRecord {
  email: string;
  subscribedAt: string;
}
