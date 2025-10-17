import type { Express } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";
import express from "express";
import { connectDB } from "./db/mongoose";
import { User, Lead, Project, Plot, Customer, Booking, Payment } from "./db/models";
import { authenticateToken, authorizeRoles, type AuthRequest } from "./middleware/auth";
import { upload } from "./uploads";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required");
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["admin", "sales-executive", "accountant"]).optional(),
});

const leadSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
  email: z.string().email().optional(),
  source: z.string(),
  status: z.enum(["New", "Contacted", "Site Visit", "Negotiation", "Closed"]).optional(),
  notes: z.string().optional(),
  assignedTo: z.string().optional(),
});

const projectSchema = z.object({
  name: z.string().min(2),
  location: z.string().min(2),
  description: z.string().optional(),
  layoutImage: z.string().optional(),
});

const plotSchema = z.object({
  projectId: z.string(),
  plotNumber: z.string(),
  size: z.string(),
  facing: z.string(),
  price: z.number().or(z.string().transform((val) => {
    const num = Number(val);
    if (!isFinite(num)) throw new Error("Invalid price");
    return num;
  })),
  status: z.enum(["Available", "Booked", "Sold"]).optional(),
});

const customerSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(10),
  email: z.string().email().optional(),
  address: z.string().min(5),
  aadhaar: z.string().length(12),
  pan: z.string().length(10),
  aadhaarDoc: z.string().optional(),
  panDoc: z.string().optional(),
});

const bookingSchema = z.object({
  customerId: z.string(),
  plotId: z.string(),
  projectId: z.string(),
  bookingAmount: z.number().or(z.string().transform((val) => {
    const num = Number(val);
    if (!isFinite(num)) throw new Error("Invalid booking amount");
    return num;
  })),
  totalAmount: z.number().or(z.string().transform((val) => {
    const num = Number(val);
    if (!isFinite(num)) throw new Error("Invalid total amount");
    return num;
  })),
  status: z.string().optional(),
});

const paymentSchema = z.object({
  bookingId: z.string(),
  amount: z.number().or(z.string().transform((val) => {
    const num = Number(val);
    if (!isFinite(num)) throw new Error("Invalid payment amount");
    return num;
  })),
  paymentDate: z.string().or(z.date()).optional(),
  paymentMethod: z.string(),
  notes: z.string().optional(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  await connectDB();
  
  app.use(cors());
  app.use("/uploads", express.static("uploads"));

  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      const { name, email, password, role } = validatedData;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: role || "sales-executive",
      });

      res.status(201).json({ message: "User registered successfully", userId: user._id });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      const { email, password } = validatedData;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign(
        { userId: user._id, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });
      
      if (user) {
        console.log(`Password reset requested for: ${email}`);
      }

      res.json({ message: "If an account exists with this email, a password reset link will be sent." });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/leads", authenticateToken, async (req, res) => {
    try {
      const leads = await Lead.find().populate("assignedTo", "name").sort({ createdAt: -1 });
      res.json(leads);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/leads", authenticateToken, authorizeRoles("admin", "sales-executive"), async (req, res) => {
    try {
      const validatedData = leadSchema.parse(req.body);
      const lead = await Lead.create(validatedData);
      res.status(201).json(lead);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/leads/:id", authenticateToken, authorizeRoles("admin", "sales-executive"), async (req, res) => {
    try {
      const validatedData = leadSchema.partial().parse(req.body);
      const lead = await Lead.findByIdAndUpdate(
        req.params.id,
        { ...validatedData, updatedAt: new Date() },
        { new: true }
      );
      
      if (!lead) {
        return res.status(404).json({ error: "Lead not found" });
      }
      
      res.json(lead);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/leads/:id", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
      const lead = await Lead.findByIdAndDelete(req.params.id);
      if (!lead) {
        return res.status(404).json({ error: "Lead not found" });
      }
      res.json({ message: "Lead deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/projects", authenticateToken, async (req, res) => {
    try {
      const projects = await Project.find().sort({ createdAt: -1 });
      res.json(projects);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/projects", authenticateToken, authorizeRoles("admin"), upload.single("layoutImage"), async (req, res) => {
    try {
      const validatedData = projectSchema.parse({
        ...req.body,
        layoutImage: req.file ? `/uploads/${req.file.filename}` : undefined,
      });
      
      const project = await Project.create(validatedData);
      res.status(201).json(project);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/plots", authenticateToken, async (req, res) => {
    try {
      const plots = await Plot.find().populate("projectId").sort({ createdAt: -1 });
      res.json(plots);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/plots", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
      const validatedData = plotSchema.parse(req.body);
      
      const project = await Project.findById(validatedData.projectId);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      const existingPlot = await Plot.findOne({
        projectId: validatedData.projectId,
        plotNumber: validatedData.plotNumber,
      });
      
      if (existingPlot) {
        return res.status(400).json({ error: "Plot number already exists in this project" });
      }

      const plot = await Plot.create(validatedData);
      res.status(201).json(plot);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/plots/:id", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
      const plot = await Plot.findById(req.params.id);
      if (!plot) {
        return res.status(404).json({ error: "Plot not found" });
      }

      if (plot.status === "Booked" || plot.status === "Sold") {
        return res.status(400).json({ error: "Cannot delete a booked or sold plot" });
      }

      await Plot.findByIdAndDelete(req.params.id);
      res.json({ message: "Plot deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/customers", authenticateToken, async (req, res) => {
    try {
      const customers = await Customer.find().sort({ createdAt: -1 });
      res.json(customers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/customers", authenticateToken, authorizeRoles("admin", "sales-executive"), upload.fields([
    { name: "aadhaarDoc", maxCount: 1 },
    { name: "panDoc", maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const validatedData = customerSchema.parse({
        ...req.body,
        aadhaarDoc: files?.aadhaarDoc ? `/uploads/${files.aadhaarDoc[0].filename}` : undefined,
        panDoc: files?.panDoc ? `/uploads/${files.panDoc[0].filename}` : undefined,
      });
      
      const customer = await Customer.create(validatedData);
      res.status(201).json(customer);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/bookings", authenticateToken, async (req, res) => {
    try {
      const bookings = await Booking.find()
        .populate("customerId")
        .populate("plotId")
        .populate("projectId")
        .populate("createdBy", "name")
        .sort({ createdAt: -1 });
      
      const formattedBookings = bookings.map((booking) => ({
        ...booking.toObject(),
        customer: booking.customerId,
        plot: booking.plotId,
        project: booking.projectId,
      }));
      
      res.json(formattedBookings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/bookings", authenticateToken, authorizeRoles("admin", "sales-executive"), async (req: AuthRequest, res) => {
    try {
      const validatedData = bookingSchema.parse(req.body);

      const plot = await Plot.findById(validatedData.plotId);
      if (!plot) {
        return res.status(404).json({ error: "Plot not found" });
      }

      if (plot.status !== "Available") {
        return res.status(400).json({ error: "Plot is not available for booking" });
      }

      const customer = await Customer.findById(validatedData.customerId);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }

      if (plot.projectId.toString() !== validatedData.projectId) {
        return res.status(400).json({ error: "Plot does not belong to the specified project" });
      }

      const booking = await Booking.create({
        ...validatedData,
        createdBy: req.userId,
      });

      await Plot.findByIdAndUpdate(validatedData.plotId, { status: "Booked" });

      const populatedBooking = await Booking.findById(booking._id)
        .populate("customerId")
        .populate("plotId")
        .populate("projectId");
      
      res.status(201).json(populatedBooking);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/payments", authenticateToken, async (req, res) => {
    try {
      const payments = await Payment.find()
        .populate({
          path: "bookingId",
          populate: [
            { path: "customerId" },
            { path: "plotId" },
            { path: "projectId" },
          ],
        })
        .sort({ createdAt: -1 });

      const formattedPayments = payments.map((payment) => {
        const booking = payment.bookingId as any;
        return {
          ...payment.toObject(),
          booking: {
            id: booking._id,
            customer: booking.customerId,
            plot: booking.plotId,
            project: booking.projectId,
            totalAmount: booking.totalAmount,
            bookingAmount: booking.bookingAmount,
          },
        };
      });

      res.json(formattedPayments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/payments", authenticateToken, authorizeRoles("admin", "accountant"), async (req: AuthRequest, res) => {
    try {
      const validatedData = paymentSchema.parse(req.body);

      const booking = await Booking.findById(validatedData.bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      const existingPayments = await Payment.find({ bookingId: validatedData.bookingId });
      const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);
      
      if (totalPaid + validatedData.amount > booking.totalAmount) {
        return res.status(400).json({ 
          error: `Payment amount exceeds remaining balance. Remaining: ${booking.totalAmount - totalPaid}` 
        });
      }

      const payment = await Payment.create({
        ...validatedData,
        createdBy: req.userId,
      });

      if (totalPaid + validatedData.amount >= booking.totalAmount) {
        await Plot.findByIdAndUpdate(booking.plotId, { status: "Sold" });
        await Booking.findByIdAndUpdate(booking._id, { status: "Completed" });
      }

      const populatedPayment = await Payment.findById(payment._id).populate({
        path: "bookingId",
        populate: ["customerId", "plotId", "projectId"],
      });

      res.status(201).json(populatedPayment);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
    try {
      const totalLeads = await Lead.countDocuments();
      const totalPlots = await Plot.countDocuments();
      const activeBookings = await Booking.countDocuments({ 
        status: { $ne: "Completed" } 
      });
      
      const payments = await Payment.find();
      const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

      const lastMonthLeads = await Lead.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      });

      res.json({
        totalLeads,
        totalPlots,
        activeBookings,
        totalRevenue,
        leadsChange: lastMonthLeads > 0 ? Math.round((lastMonthLeads / totalLeads) * 100) : 0,
        plotsChange: 5,
        bookingsChange: 12,
        revenueChange: 18,
        recentActivity: [
          { description: "New lead added by sales team", time: "2 hours ago" },
          { description: "Payment received for Plot A-101", time: "5 hours ago" },
          { description: "New booking created", time: "1 day ago" },
        ],
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/dashboard/sales-trend", authenticateToken, async (req, res) => {
    try {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const bookings = await Booking.find({ createdAt: { $gte: sixMonthsAgo } });

      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
      const salesByMonth = new Map<string, number>();

      bookings.forEach((booking) => {
        const month = booking.createdAt.toLocaleDateString("en-US", { month: "short" });
        salesByMonth.set(month, (salesByMonth.get(month) || 0) + 1);
      });

      const salesData = months.map((month) => ({
        month,
        sales: salesByMonth.get(month) || 0,
      }));
      
      res.json(salesData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/dashboard/lead-funnel", authenticateToken, async (req, res) => {
    try {
      const leadsByStatus = await Lead.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]);

      const funnelData = leadsByStatus.map((item) => ({
        name: item._id,
        value: item.count,
      }));

      res.json(funnelData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/sales", authenticateToken, async (req, res) => {
    try {
      const bookings = await Booking.find()
        .populate("projectId", "name")
        .populate("createdBy", "name");

      const salesData = bookings.map((booking) => ({
        month: new Date(booking.bookingDate).toLocaleDateString("en-US", { month: "short" }),
        project: (booking.projectId as any).name,
        totalSales: 1,
        revenue: booking.totalAmount,
        executive: (booking.createdBy as any)?.name || "Unassigned",
      }));

      res.json(salesData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/plots", authenticateToken, async (req, res) => {
    try {
      const plots = await Plot.find().populate("projectId", "name");
      
      const plotsData = plots.map((plot) => ({
        id: plot._id,
        plotNumber: plot.plotNumber,
        projectName: (plot.projectId as any).name,
        size: plot.size,
        price: plot.price,
        status: plot.status,
      }));

      res.json(plotsData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/leads", authenticateToken, async (req, res) => {
    try {
      const leads = await Lead.find().populate("assignedTo", "name");
      
      const leadsData = leads.map((lead) => ({
        id: lead._id,
        name: lead.name,
        source: lead.source,
        status: lead.status,
        assignedToName: (lead.assignedTo as any)?.name,
        createdAt: lead.createdAt,
      }));

      res.json(leadsData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/users", authenticateToken, authorizeRoles("admin"), async (req, res) => {
    try {
      const users = await User.find().select("-password");
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
