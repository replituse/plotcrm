import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "admin" | "sales-executive" | "accountant";
  createdAt: Date;
}

export interface ILead extends Document {
  name: string;
  phone: string;
  email?: string;
  source: string;
  status: "New" | "Contacted" | "Site Visit" | "Negotiation" | "Closed";
  notes?: string;
  assignedTo?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProject extends Document {
  name: string;
  location: string;
  layoutImage?: string;
  description?: string;
  createdAt: Date;
}

export interface IPlot extends Document {
  projectId: mongoose.Types.ObjectId;
  plotNumber: string;
  size: string;
  facing: string;
  price: number;
  status: "Available" | "Booked" | "Sold";
  createdAt: Date;
}

export interface ICustomer extends Document {
  name: string;
  phone: string;
  email?: string;
  address: string;
  aadhaar: string;
  pan: string;
  aadhaarDoc?: string;
  panDoc?: string;
  createdAt: Date;
}

export interface IBooking extends Document {
  customerId: mongoose.Types.ObjectId;
  plotId: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  bookingAmount: number;
  totalAmount: number;
  status: string;
  bookingDate: Date;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
}

export interface IPayment extends Document {
  bookingId: mongoose.Types.ObjectId;
  amount: number;
  paymentDate: Date;
  paymentMethod: string;
  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "sales-executive", "accountant"], default: "sales-executive" },
  createdAt: { type: Date, default: Date.now },
});

const LeadSchema = new Schema<ILead>({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  source: { type: String, required: true },
  status: { type: String, enum: ["New", "Contacted", "Site Visit", "Negotiation", "Closed"], default: "New" },
  notes: String,
  assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const ProjectSchema = new Schema<IProject>({
  name: { type: String, required: true },
  location: { type: String, required: true },
  layoutImage: String,
  description: String,
  createdAt: { type: Date, default: Date.now },
});

const PlotSchema = new Schema<IPlot>({
  projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  plotNumber: { type: String, required: true },
  size: { type: String, required: true },
  facing: { type: String, required: true },
  price: { type: Number, required: true },
  status: { type: String, enum: ["Available", "Booked", "Sold"], default: "Available" },
  createdAt: { type: Date, default: Date.now },
});

const CustomerSchema = new Schema<ICustomer>({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  address: { type: String, required: true },
  aadhaar: { type: String, required: true },
  pan: { type: String, required: true },
  aadhaarDoc: String,
  panDoc: String,
  createdAt: { type: Date, default: Date.now },
});

const BookingSchema = new Schema<IBooking>({
  customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
  plotId: { type: Schema.Types.ObjectId, ref: "Plot", required: true },
  projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
  bookingAmount: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  status: { type: String, default: "Active" },
  bookingDate: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

const PaymentSchema = new Schema<IPayment>({
  bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, default: Date.now },
  paymentMethod: { type: String, required: true },
  notes: String,
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
});

export const User = mongoose.model<IUser>("User", UserSchema);
export const Lead = mongoose.model<ILead>("Lead", LeadSchema);
export const Project = mongoose.model<IProject>("Project", ProjectSchema);
export const Plot = mongoose.model<IPlot>("Plot", PlotSchema);
export const Customer = mongoose.model<ICustomer>("Customer", CustomerSchema);
export const Booking = mongoose.model<IBooking>("Booking", BookingSchema);
export const Payment = mongoose.model<IPayment>("Payment", PaymentSchema);
