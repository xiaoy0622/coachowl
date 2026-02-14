import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler";

export async function listPayments(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { start, end } = req.query;

    const where: any = { tutorId };
    if (start && end) {
      where.paidAt = {
        gte: new Date(start as string),
        lte: new Date(end as string),
      };
    }

    const payments = await prisma.payment.findMany({
      where,
      orderBy: { paidAt: "desc" },
    });

    res.json(payments);
  } catch (error) {
    next(error);
  }
}

export async function createPayment(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { studentId, amount, currency, description, paidAt } = req.body;

    if (!amount) {
      throw new AppError(400, "Amount is required");
    }

    const payment = await prisma.payment.create({
      data: {
        tutorId,
        studentId,
        amount,
        currency,
        description,
        paidAt: paidAt ? new Date(paidAt) : new Date(),
      },
    });

    res.status(201).json(payment);
  } catch (error) {
    next(error);
  }
}

export async function getRevenueReport(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { start, end, groupBy = "month" } = req.query;

    const where: any = { tutorId, status: "COMPLETED" };
    if (start && end) {
      where.paidAt = {
        gte: new Date(start as string),
        lte: new Date(end as string),
      };
    }

    const payments = await prisma.payment.findMany({
      where,
      orderBy: { paidAt: "asc" },
    });

    // Group by period
    const grouped: Record<string, { total: number; count: number }> = {};
    for (const p of payments) {
      let key: string;
      const d = p.paidAt;
      if (groupBy === "day") {
        key = d.toISOString().split("T")[0];
      } else if (groupBy === "week") {
        const weekStart = new Date(d);
        weekStart.setDate(d.getDate() - d.getDay());
        key = weekStart.toISOString().split("T")[0];
      } else {
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      }
      if (!grouped[key]) {
        grouped[key] = { total: 0, count: 0 };
      }
      grouped[key].total += p.amount;
      grouped[key].count += 1;
    }

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      totalRevenue,
      totalPayments: payments.length,
      breakdown: Object.entries(grouped).map(([period, data]) => ({
        period,
        ...data,
      })),
    });
  } catch (error) {
    next(error);
  }
}
