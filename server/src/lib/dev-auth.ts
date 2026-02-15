import { Request, Response, NextFunction } from "express";
import { prisma } from "./prisma";

export const DEV_CLERK_ID = "dev_user_001";
export const DEV_USER_EMAIL = "dev@coachowl.local";

/**
 * Seed a dev user into the database on startup if it doesn't exist,
 * along with rich test data for every feature area.
 */
export async function seedDevUser() {
  const existing = await prisma.user.findUnique({
    where: { clerkId: DEV_CLERK_ID },
    include: { students: true },
  });

  if (!existing) {
    await prisma.user.create({
      data: {
        clerkId: DEV_CLERK_ID,
        email: DEV_USER_EMAIL,
        firstName: "Dev",
        lastName: "Tutor",
        phone: "+1 555 000 0000",
        role: "TUTOR",
        onboarded: true,
        tutorProfile: {
          create: {
            bio: "Experienced tutor specializing in STEM subjects and test prep. I make learning fun and effective!",
            slug: "dev-tutor",
            specialties: ["Mathematics", "Physics", "Computer Science", "Chemistry"],
            isPublic: true,
          },
        },
      },
    });
    console.log("[dev-auth] Seeded dev user (Dev Tutor)");
  } else {
    console.log("[dev-auth] Dev user already exists");
  }

  // Seed additional data only if no students exist yet
  const user = await prisma.user.findUnique({
    where: { clerkId: DEV_CLERK_ID },
    include: { students: true },
  });
  if (!user || user.students.length > 0) return;

  const tutorId = user.id;
  const now = new Date();

  // ── Tags ──
  const tags = await Promise.all(
    [
      { name: "Regular", color: "#22c55e" },
      { name: "Trial", color: "#f59e0b" },
      { name: "Exam Prep", color: "#ef4444" },
      { name: "Group", color: "#8b5cf6" },
      { name: "Online Only", color: "#3b82f6" },
    ].map((t) =>
      prisma.tag.create({ data: { ...t, tutorId } })
    )
  );

  // ── Students ──
  const studentsData = [
    { firstName: "Alice", lastName: "Chen", email: "alice.chen@example.com", phone: "+1 555 111 1111", notes: "Preparing for AP Calculus exam in May. Strong in algebra, needs work on integration techniques." },
    { firstName: "Bob", lastName: "Martinez", email: "bob.martinez@example.com", phone: "+1 555 222 2222", notes: "Weekly physics tutoring. Visual learner — use diagrams." },
    { firstName: "Charlie", lastName: "Kim", email: "charlie.kim@example.com", phone: "+1 555 333 3333", notes: "Computer science fundamentals. Working through data structures." },
    { firstName: "Diana", lastName: "Patel", email: "diana.patel@example.com", phone: "+1 555 444 4444", notes: "Chemistry tutoring for university entrance. Needs organic chem focus." },
    { firstName: "Ethan", lastName: "Williams", email: "ethan.w@example.com", phone: "+1 555 555 5555", notes: "Group session student. Math & physics combo." },
    { firstName: "Fiona", lastName: "O'Brien", email: "fiona.ob@example.com", phone: "+1 555 666 6666", notes: "Trial student — first session completed. Interested in ongoing math tutoring." },
    { firstName: "George", lastName: "Nakamura", email: "george.n@example.com", phone: "+1 555 777 7777", notes: "Advanced placement physics. Very motivated." },
    { firstName: "Hannah", lastName: "Singh", email: "hannah.s@example.com", notes: "SAT math prep. Target score 750+." },
  ];

  const students = await Promise.all(
    studentsData.map((s) =>
      prisma.student.create({ data: { ...s, tutorId } })
    )
  );

  // ── Student–Tag assignments ──
  const tagAssignments = [
    { studentIdx: 0, tagNames: ["Regular", "Exam Prep"] },
    { studentIdx: 1, tagNames: ["Regular"] },
    { studentIdx: 2, tagNames: ["Regular"] },
    { studentIdx: 3, tagNames: ["Regular", "Exam Prep"] },
    { studentIdx: 4, tagNames: ["Group"] },
    { studentIdx: 5, tagNames: ["Trial"] },
    { studentIdx: 6, tagNames: ["Regular", "Exam Prep"] },
    { studentIdx: 7, tagNames: ["Online Only", "Exam Prep"] },
  ];

  for (const { studentIdx, tagNames } of tagAssignments) {
    for (const tagName of tagNames) {
      const tag = tags.find((t) => t.name === tagName)!;
      await prisma.studentTag.create({
        data: { studentId: students[studentIdx].id, tagId: tag.id },
      });
    }
  }

  // ── Courses ──
  const courses = await Promise.all([
    prisma.course.create({
      data: {
        tutorId,
        name: "AP Calculus Prep",
        description: "Intensive preparation for the AP Calculus AB/BC exam covering limits, derivatives, integrals, and series.",
        durationMin: 60,
        price: 75,
        currency: "USD",
        maxStudents: 1,
        locationType: "ONLINE",
        color: "#6366f1",
      },
    }),
    prisma.course.create({
      data: {
        tutorId,
        name: "Physics Fundamentals",
        description: "Core physics concepts: mechanics, thermodynamics, waves, and electromagnetism.",
        durationMin: 60,
        price: 70,
        currency: "USD",
        maxStudents: 1,
        locationType: "ONLINE",
        color: "#3b82f6",
      },
    }),
    prisma.course.create({
      data: {
        tutorId,
        name: "Intro to Programming",
        description: "Learn programming fundamentals with Python — variables, loops, functions, and data structures.",
        durationMin: 90,
        price: 85,
        currency: "USD",
        maxStudents: 1,
        locationType: "ONLINE",
        color: "#22c55e",
      },
    }),
    prisma.course.create({
      data: {
        tutorId,
        name: "Group Math Workshop",
        description: "Small-group problem-solving sessions for algebra and pre-calculus topics.",
        durationMin: 90,
        price: 40,
        currency: "USD",
        maxStudents: 4,
        locationType: "HYBRID",
        color: "#f59e0b",
      },
    }),
    prisma.course.create({
      data: {
        tutorId,
        name: "SAT Math Bootcamp",
        description: "Focused SAT math preparation covering all question types and test strategies.",
        durationMin: 120,
        price: 100,
        currency: "USD",
        maxStudents: 1,
        locationType: "ONLINE",
        color: "#ef4444",
      },
    }),
  ]);

  // ── Availability (Mon–Fri 9am–5pm, Sat 10am–2pm) ──
  const availSlots = [
    { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" },
    { dayOfWeek: 2, startTime: "09:00", endTime: "17:00" },
    { dayOfWeek: 3, startTime: "09:00", endTime: "17:00" },
    { dayOfWeek: 4, startTime: "09:00", endTime: "17:00" },
    { dayOfWeek: 5, startTime: "09:00", endTime: "17:00" },
    { dayOfWeek: 6, startTime: "10:00", endTime: "14:00" },
  ];

  await Promise.all(
    availSlots.map((slot) =>
      prisma.availability.create({ data: { tutorId, ...slot } })
    )
  );

  // ── Lessons ──
  // Helper: create date relative to today
  function relDay(daysOffset: number, hour: number, min = 0) {
    const d = new Date(now);
    d.setDate(d.getDate() + daysOffset);
    d.setHours(hour, min, 0, 0);
    return d;
  }

  // Past lessons (completed)
  const pastLessons = await Promise.all([
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[0].id,
        title: "Limits & Continuity Review",
        description: "Reviewed epsilon-delta definition and key limit theorems.",
        startTime: relDay(-7, 10),
        endTime: relDay(-7, 11),
        locationType: "ONLINE",
        status: "COMPLETED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[1].id,
        title: "Newton's Laws Deep Dive",
        description: "Covered all three laws with real-world applications and problem sets.",
        startTime: relDay(-6, 14),
        endTime: relDay(-6, 15),
        locationType: "ONLINE",
        status: "COMPLETED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[2].id,
        title: "Python Functions & Scope",
        description: "Covered function definitions, parameters, return values, and variable scope.",
        startTime: relDay(-5, 10),
        endTime: relDay(-5, 11, 30),
        locationType: "ONLINE",
        status: "COMPLETED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[0].id,
        title: "Derivatives — Chain Rule",
        description: "Worked through chain rule problems and composite function differentiation.",
        startTime: relDay(-3, 10),
        endTime: relDay(-3, 11),
        locationType: "ONLINE",
        status: "COMPLETED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[3].id,
        title: "Algebra Problem Set Workshop",
        description: "Group session solving quadratic and polynomial problems.",
        startTime: relDay(-2, 16),
        endTime: relDay(-2, 17, 30),
        locationType: "HYBRID",
        location: "Room 204, Community Center",
        status: "COMPLETED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[1].id,
        title: "Energy & Momentum",
        description: "Conservation of energy, work-energy theorem, elastic/inelastic collisions.",
        startTime: relDay(-1, 14),
        endTime: relDay(-1, 15),
        locationType: "ONLINE",
        status: "COMPLETED",
      },
    }),
  ]);

  // Upcoming lessons (scheduled)
  const upcomingLessons = await Promise.all([
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[0].id,
        title: "Integration Techniques",
        description: "U-substitution and integration by parts.",
        startTime: relDay(1, 10),
        endTime: relDay(1, 11),
        locationType: "ONLINE",
        status: "SCHEDULED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[2].id,
        title: "Data Structures — Lists & Dicts",
        description: "Python lists, dictionaries, and common operations.",
        startTime: relDay(1, 14),
        endTime: relDay(1, 15, 30),
        locationType: "ONLINE",
        status: "SCHEDULED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[1].id,
        title: "Waves & Optics Intro",
        description: "Wave properties, reflection, refraction, and lens equations.",
        startTime: relDay(2, 10),
        endTime: relDay(2, 11),
        locationType: "ONLINE",
        status: "SCHEDULED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[4].id,
        title: "SAT Math — Algebra Section",
        description: "Heart of Algebra practice questions and strategies.",
        startTime: relDay(3, 9),
        endTime: relDay(3, 11),
        locationType: "ONLINE",
        status: "SCHEDULED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[3].id,
        title: "Pre-Calculus Group Session",
        description: "Trig identities and unit circle review.",
        startTime: relDay(4, 16),
        endTime: relDay(4, 17, 30),
        locationType: "HYBRID",
        location: "Room 204, Community Center",
        status: "SCHEDULED",
      },
    }),
    prisma.lesson.create({
      data: {
        tutorId,
        courseId: courses[0].id,
        title: "AP Calc Practice Exam",
        description: "Full timed practice exam under test conditions.",
        startTime: relDay(6, 10),
        endTime: relDay(6, 12),
        locationType: "ONLINE",
        status: "SCHEDULED",
      },
    }),
  ]);

  // A cancelled lesson
  await prisma.lesson.create({
    data: {
      tutorId,
      courseId: courses[1].id,
      title: "Thermodynamics Review",
      description: "Cancelled — student sick.",
      startTime: relDay(-4, 14),
      endTime: relDay(-4, 15),
      locationType: "ONLINE",
      status: "CANCELLED",
    },
  });

  // ── Lesson Attendees ──
  const attendeeData = [
    // Past lessons
    { lessonIdx: 0, lessons: pastLessons, studentIdx: 0, attendance: "PRESENT" as const },
    { lessonIdx: 1, lessons: pastLessons, studentIdx: 1, attendance: "PRESENT" as const },
    { lessonIdx: 2, lessons: pastLessons, studentIdx: 2, attendance: "PRESENT" as const },
    { lessonIdx: 3, lessons: pastLessons, studentIdx: 0, attendance: "PRESENT" as const },
    { lessonIdx: 4, lessons: pastLessons, studentIdx: 4, attendance: "PRESENT" as const },
    { lessonIdx: 4, lessons: pastLessons, studentIdx: 5, attendance: "LATE" as const },
    { lessonIdx: 5, lessons: pastLessons, studentIdx: 1, attendance: "PRESENT" as const },
    { lessonIdx: 5, lessons: pastLessons, studentIdx: 6, attendance: "PRESENT" as const },
    // Upcoming lessons
    { lessonIdx: 0, lessons: upcomingLessons, studentIdx: 0, attendance: "PENDING" as const },
    { lessonIdx: 1, lessons: upcomingLessons, studentIdx: 2, attendance: "PENDING" as const },
    { lessonIdx: 2, lessons: upcomingLessons, studentIdx: 1, attendance: "PENDING" as const },
    { lessonIdx: 2, lessons: upcomingLessons, studentIdx: 6, attendance: "PENDING" as const },
    { lessonIdx: 3, lessons: upcomingLessons, studentIdx: 7, attendance: "PENDING" as const },
    { lessonIdx: 4, lessons: upcomingLessons, studentIdx: 4, attendance: "PENDING" as const },
    { lessonIdx: 4, lessons: upcomingLessons, studentIdx: 5, attendance: "PENDING" as const },
    { lessonIdx: 5, lessons: upcomingLessons, studentIdx: 0, attendance: "PENDING" as const },
  ];

  await Promise.all(
    attendeeData.map((a) =>
      prisma.lessonAttendee.create({
        data: {
          lessonId: a.lessons[a.lessonIdx].id,
          studentId: students[a.studentIdx].id,
          attendance: a.attendance,
        },
      })
    )
  );

  // ── Lesson Notes (on past lessons) ──
  await Promise.all([
    prisma.lessonNote.create({
      data: {
        lessonId: pastLessons[0].id,
        content: "Alice showed good understanding of limits at infinity. Needs more practice with piecewise function continuity. Assigned problems 4.1–4.15 from textbook.",
      },
    }),
    prisma.lessonNote.create({
      data: {
        lessonId: pastLessons[1].id,
        content: "Bob grasped Newton's first and second laws well. Third law applications (action-reaction pairs) need reinforcement. Used bridge and rocket examples.",
      },
    }),
    prisma.lessonNote.create({
      data: {
        lessonId: pastLessons[2].id,
        content: "Charlie completed the functions exercise set. Struggled with closures and scope — revisit next session. Homework: build a simple calculator using functions.",
      },
    }),
    prisma.lessonNote.create({
      data: {
        lessonId: pastLessons[3].id,
        content: "Chain rule clicking now. Alice solved 15/15 problems correctly. Ready to move to implicit differentiation next week.",
      },
    }),
    prisma.lessonNote.create({
      data: {
        lessonId: pastLessons[4].id,
        content: "Good group dynamic. Ethan helped Fiona with factoring — peer learning working well. Covered completing the square and quadratic formula.",
      },
    }),
    prisma.lessonNote.create({
      data: {
        lessonId: pastLessons[5].id,
        content: "Covered both conservation of energy and momentum. Bob and George both strong on energy problems. Momentum word problems need more practice.",
      },
    }),
  ]);

  // ── Booking Settings ──
  await prisma.bookingSetting.create({
    data: {
      tutorId,
      requireApproval: true,
      cancellationHours: 24,
      bookingLink: "dev-tutor",
      welcomeMessage: "Thanks for booking a session with me! Please bring any materials or questions you'd like to cover.",
    },
  });

  // ── Bookings ──
  await Promise.all([
    prisma.booking.create({
      data: {
        tutorId,
        studentId: students[3].id,
        startTime: relDay(2, 14),
        endTime: relDay(2, 15),
        status: "APPROVED",
        notes: "First chemistry session — review organic nomenclature.",
      },
    }),
    prisma.booking.create({
      data: {
        tutorId,
        studentId: students[5].id,
        startTime: relDay(5, 10),
        endTime: relDay(5, 11),
        status: "PENDING",
        notes: "Follow-up trial session for ongoing math tutoring.",
      },
    }),
    prisma.booking.create({
      data: {
        tutorId,
        guestName: "Sarah Johnson",
        guestEmail: "sarah.j@example.com",
        guestPhone: "+1 555 888 8888",
        startTime: relDay(5, 14),
        endTime: relDay(5, 15),
        status: "PENDING",
        notes: "New inquiry — interested in SAT prep for her son.",
      },
    }),
    prisma.booking.create({
      data: {
        tutorId,
        studentId: students[7].id,
        startTime: relDay(-8, 9),
        endTime: relDay(-8, 11),
        status: "APPROVED",
        notes: "Initial SAT diagnostic session.",
      },
    }),
    prisma.booking.create({
      data: {
        tutorId,
        guestName: "Tom Lee",
        guestEmail: "tom.lee@example.com",
        startTime: relDay(-10, 10),
        endTime: relDay(-10, 11),
        status: "REJECTED",
        notes: "Requested chemistry tutoring — not in my schedule at that time.",
      },
    }),
  ]);

  // ── Package Templates ──
  const packages = await Promise.all([
    prisma.packageTemplate.create({
      data: {
        tutorId,
        name: "Starter Pack",
        totalLessons: 4,
        price: 260,
        currency: "USD",
        validDays: 60,
      },
    }),
    prisma.packageTemplate.create({
      data: {
        tutorId,
        name: "Monthly Plan",
        totalLessons: 8,
        price: 480,
        currency: "USD",
        validDays: 30,
      },
    }),
    prisma.packageTemplate.create({
      data: {
        tutorId,
        name: "Exam Prep Bundle",
        totalLessons: 12,
        price: 840,
        currency: "USD",
        validDays: 90,
      },
    }),
    prisma.packageTemplate.create({
      data: {
        tutorId,
        name: "SAT Intensive",
        totalLessons: 10,
        price: 900,
        currency: "USD",
        validDays: 45,
      },
    }),
  ]);

  // ── Student Packages ──
  const thirtyDaysFromNow = new Date(now);
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

  const sixtyDaysFromNow = new Date(now);
  sixtyDaysFromNow.setDate(sixtyDaysFromNow.getDate() + 60);

  await Promise.all([
    prisma.studentPackage.create({
      data: {
        studentId: students[0].id,
        templateId: packages[2].id,
        totalLessons: 12,
        usedLessons: 4,
        expiresAt: sixtyDaysFromNow,
      },
    }),
    prisma.studentPackage.create({
      data: {
        studentId: students[1].id,
        templateId: packages[1].id,
        totalLessons: 8,
        usedLessons: 3,
        expiresAt: thirtyDaysFromNow,
      },
    }),
    prisma.studentPackage.create({
      data: {
        studentId: students[2].id,
        templateId: packages[0].id,
        totalLessons: 4,
        usedLessons: 1,
        expiresAt: sixtyDaysFromNow,
      },
    }),
    prisma.studentPackage.create({
      data: {
        studentId: students[7].id,
        templateId: packages[3].id,
        totalLessons: 10,
        usedLessons: 1,
        expiresAt: sixtyDaysFromNow,
      },
    }),
  ]);

  // ── Payments ──
  await Promise.all([
    prisma.payment.create({
      data: {
        tutorId,
        studentId: students[0].id,
        amount: 840,
        currency: "USD",
        description: "Exam Prep Bundle — Alice Chen",
        status: "COMPLETED",
        paidAt: relDay(-14, 12),
      },
    }),
    prisma.payment.create({
      data: {
        tutorId,
        studentId: students[1].id,
        amount: 480,
        currency: "USD",
        description: "Monthly Plan — Bob Martinez",
        status: "COMPLETED",
        paidAt: relDay(-10, 9),
      },
    }),
    prisma.payment.create({
      data: {
        tutorId,
        studentId: students[2].id,
        amount: 260,
        currency: "USD",
        description: "Starter Pack — Charlie Kim",
        status: "COMPLETED",
        paidAt: relDay(-7, 15),
      },
    }),
    prisma.payment.create({
      data: {
        tutorId,
        studentId: students[4].id,
        amount: 40,
        currency: "USD",
        description: "Group Math Workshop — single session",
        status: "COMPLETED",
        paidAt: relDay(-2, 17),
      },
    }),
    prisma.payment.create({
      data: {
        tutorId,
        studentId: students[7].id,
        amount: 900,
        currency: "USD",
        description: "SAT Intensive — Hannah Singh",
        status: "COMPLETED",
        paidAt: relDay(-8, 11),
      },
    }),
    prisma.payment.create({
      data: {
        tutorId,
        studentId: students[5].id,
        amount: 75,
        currency: "USD",
        description: "Trial session — Fiona O'Brien",
        status: "PENDING",
        paidAt: relDay(-2, 18),
      },
    }),
  ]);

  console.log("[dev-auth] Seeded test data: 8 students, 5 courses, 13 lessons, 6 availability slots, 5 bookings, 4 packages, 6 payments, 5 tags");
}

/**
 * Fake clerkMiddleware — injects auth object with dev user ID on every request.
 */
export function fakeClerkMiddleware() {
  return (_req: Request, _res: Response, next: NextFunction) => {
    (_req as any).auth = {
      userId: DEV_CLERK_ID,
      sessionId: "dev_session",
    };
    next();
  };
}

/**
 * Fake requireAuth — always passes (dev user is always "signed in").
 */
export function fakeRequireAuth() {
  return (_req: Request, _res: Response, next: NextFunction) => {
    next();
  };
}
