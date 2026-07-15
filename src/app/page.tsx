import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  Layers3,
  LockKeyhole,
  School,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const foundations = [
  {
    icon: Building2,
    title: "Multi-sekolah sejak awal",
    description:
      "Batas tenant menjadi bagian dari model data, service, dan repository—bukan sekadar filter antarmuka.",
  },
  {
    icon: LockKeyhole,
    title: "Aman berdasarkan peran",
    description:
      "RBAC granular, audit trail, validasi server, dan pola deny-by-default disiapkan sebagai fondasi.",
  },
  {
    icon: Layers3,
    title: "Modular dan bertahap",
    description:
      "Setiap domain sekolah dapat dikembangkan dan diuji secara independen tanpa membuat satu modul raksasa.",
  },
];

const stack = [
  "Next.js 16",
  "React 19",
  "TypeScript strict",
  "Tailwind CSS 4",
  "shadcn/ui",
  "Prisma 7",
  "PostgreSQL 18",
  "Vitest",
];

export default function Home() {
  return (
    <main className="bg-background text-foreground relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_18%_18%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent_40%),radial-gradient(circle_at_82%_8%,oklch(0.78_0.12_220/0.22),transparent_35%)]" />

      <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-3"
          aria-label="EduSmart School ERP"
        >
          <span className="bg-primary text-primary-foreground shadow-primary/20 grid size-10 place-items-center rounded-xl shadow-lg">
            <School className="size-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-tight">
              EduSmart
            </span>
            <span className="text-muted-foreground block text-xs">
              School ERP
            </span>
          </span>
        </Link>

        <Badge
          variant="outline"
          className="border-primary/20 bg-background/60 text-primary backdrop-blur"
        >
          Fondasi Tahap 1
        </Badge>
      </header>

      <section className="relative mx-auto grid w-full max-w-7xl gap-12 px-5 pt-16 pb-20 sm:px-8 md:pt-24 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:px-10 lg:pb-28">
        <div>
          <Badge className="bg-primary/10 text-primary mb-6">
            <CheckCircle2 data-icon="inline-start" />
            Arsitektur SaaS siap dikembangkan
          </Badge>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl lg:text-6xl lg:leading-[1.04]">
            Satu fondasi digital untuk seluruh operasional sekolah.
          </h1>
          <p className="text-muted-foreground mt-6 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">
            EduSmart School ERP dirancang untuk SMK Queen Al-Falah dan sekolah
            Indonesia lain sebagai produk multi-tenant yang aman, mudah
            digunakan, dan siap tumbuh dari MVP menjadi SaaS penuh.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/api/v1/health"
              className={cn(buttonVariants({ size: "lg" }), "h-11 px-5")}
            >
              Periksa API
              <ArrowRight data-icon="inline-end" />
            </Link>
            <Link
              href="https://github.com/prisma/prisma"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 px-5",
              )}
            >
              <Database data-icon="inline-start" />
              Fondasi data Prisma
            </Link>
          </div>

          <div
            className="mt-10 flex flex-wrap gap-2"
            aria-label="Stack teknologi"
          >
            {stack.map((item) => (
              <span
                key={item}
                className="bg-background/60 text-muted-foreground rounded-full border px-3 py-1.5 text-xs backdrop-blur"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          {foundations.map(({ icon: Icon, title, description }, index) => (
            <Card
              key={title}
              className={cn(
                "bg-card/80 border-0 shadow-xl shadow-slate-950/5 backdrop-blur",
                index === 1 && "lg:translate-x-6",
              )}
            >
              <CardHeader className="grid grid-cols-[auto_1fr] items-center gap-x-4">
                <span className="bg-primary/10 text-primary row-span-2 grid size-11 place-items-center rounded-xl">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <CardTitle>{title}</CardTitle>
                <CardDescription className="mt-0.5 leading-6">
                  {description}
                </CardDescription>
              </CardHeader>
              <CardContent className="sr-only">
                Fondasi arsitektur EduSmart School ERP.
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="bg-muted/30 relative border-t">
        <div className="text-muted-foreground mx-auto flex w-full max-w-7xl flex-col gap-2 px-5 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p>EduSmart School ERP · Bahasa utama Indonesia</p>
          <p>
            Fondasi: arsitektur, tenant isolation, RBAC, Prisma, Docker, dan
            quality gates.
          </p>
        </div>
      </footer>
    </main>
  );
}
