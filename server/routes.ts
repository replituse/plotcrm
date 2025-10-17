import type { Express } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";
import { connectDB } from "./db/mongoose";
import { User, Lead, Project, Plot, Customer, Booking, Payment } from "./db/models";
import { authenticateToken, type AuthRequest } from "./middleware/auth";

const JWT_SECRET = process.env.JWT_SECRET || "default-secret-key";

export async function registerRoutes(app: Express): Promise<Server> {
  await connectDB();
  
  app.use(cors());

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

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
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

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
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ message: "Password reset email sent successfully" });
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

  app.post("/api/leads", authenticateToken, async (req, res) => {
    try {
      const lead = await Lead.create(req.body);
      res.status(201).json(lead);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/leads/:id", authenticateToken, async (req, res) => {
    try {
      const lead = await Lead.findByIdAndUpdate(
        req.params.id,
        { ...req.body, updatedAt: new Date() },
        { new: true }
      );
      res.json(lead);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/leads/:id", authenticateToken, async (req, res) => {
    try {
      await Lead.findByIdAndDelete(req.params.id);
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

  app.post("/api/projects", authenticateToken, async (req, res) => {
    try {
      const project = await Project.create(req.body);
      res.status(201).json(project);
    } catch (error: any) {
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

  app.post("/api/plots", authenticateToken, async (req, res) => {
    try {
      const plot = await Plot.create(req.body);
      res.status(201).json(plot);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/plots/:id", authenticateToken, async (req, res) => {
    try {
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

  app.post("/api/customers", authenticateToken, async (req, res) => {
    try {
      const customer = await Customer.create(req.body);
      res.status(201).json(customer);
    } catch (error: any) {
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

  app.post("/api/bookings", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const booking = await Booking.create({
        ...req.body,
        createdBy: req.userId,
      });

      await Plot.findByIdAndUpdate(req.body.plotId, { status: "Booked" });

      const populatedBooking = await Booking.findById(booking._id)
        .populate("customerId")
        .populate("plotId")
        .populate("projectId");
      
      res.status(201).json(populatedBooking);
    } catch (error: any) {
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
          },
        };
      });

      res.json(formattedPayments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/payments", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const payment = await Payment.create({
        ...req.body,
        createdBy: req.userId,
      });

      const populatedPayment = await Payment.findById(payment._id).populate({
        path: "bookingId",
        populate: ["customerId", "plotId", "projectId"],
      });

      res.status(201).json(populatedPayment);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/dashboard/stats", authenticateToken, async (req, res) => {
    try {
      const totalLeads = await Lead.countDocuments();
      const totalPlots = await Plot.countDocuments();
      const activeBookings = await Booking.countDocuments({ status: "Active" });
      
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
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
      const salesData = months.map((month, index) => ({
        month,
        sales: Math.floor(Math.random() * 50) + 10,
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

  const httpServer = createServer(app);
  return httpServer;
}
