import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Users, Calendar, DollarSign, BookOpen } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    studentCount: 0,
    upcomingLessons: 0,
    revenue: 0,
    courseCount: 0,
  });

  useEffect(() => {
    async function load() {
      try {
        const [students, lessons, courses] = await Promise.all([
          api.get<{ total: number }>("/students?limit=1"),
          api.get<any[]>(
            `/lessons?start=${new Date().toISOString()}&end=${new Date(Date.now() + 7 * 86400000).toISOString()}`
          ),
          api.get<any[]>("/courses"),
        ]);
        setStats({
          studentCount: students.total || 0,
          upcomingLessons: Array.isArray(lessons) ? lessons.length : 0,
          revenue: 0,
          courseCount: Array.isArray(courses) ? courses.length : 0,
        });
      } catch {
        // API may not be connected yet
      }
    }
    load();
  }, []);

  const cards = [
    {
      title: "Students",
      value: stats.studentCount,
      icon: Users,
      desc: "Active students",
    },
    {
      title: "This Week",
      value: stats.upcomingLessons,
      icon: Calendar,
      desc: "Upcoming lessons",
    },
    {
      title: "Courses",
      value: stats.courseCount,
      icon: BookOpen,
      desc: "Active course types",
    },
    {
      title: "Revenue",
      value: `$${stats.revenue}`,
      icon: DollarSign,
      desc: "This month",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
