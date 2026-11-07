"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Info,
  Minus,
  Plus,
  Receipt,
  ShieldCheck,
  Wallet,
} from "lucide-react";

const BASE_SALARY = 2_340_000;
const INSURANCE_CAP = BASE_SALARY * 20;
const PERSONAL_DEDUCTION = 11_000_000;
const DEPENDENT_DEDUCTION = 4_400_000;
const INSURANCE_RATE = 0.105;

const BRACKETS = [
  { limit: 5_000_000, rate: 0.05 },
  { limit: 10_000_000, rate: 0.1 },
  { limit: 18_000_000, rate: 0.15 },
  { limit: 32_000_000, rate: 0.2 },
  { limit: 52_000_000, rate: 0.25 },
  { limit: 80_000_000, rate: 0.3 },
  { limit: Number.POSITIVE_INFINITY, rate: 0.35 },
];

function formatVnd(value: number): string {
  return `${Math.round(value).toLocaleString("vi-VN")} đ`;
}

function calcInsurance(gross: number): number {
  return Math.min(Math.max(gross, 0), INSURANCE_CAP) * INSURANCE_RATE;
}

function calcTaxableIncome(gross: number, dependents: number): number {
  return Math.max(
    0,
    gross -
      calcInsurance(gross) -
      PERSONAL_DEDUCTION -
      dependents * DEPENDENT_DEDUCTION,
  );
}

function calcTax(gross: number, dependents: number): number {
  let remaining = calcTaxableIncome(gross, dependents);
  let previousLimit = 0;
  let tax = 0;
  for (const bracket of BRACKETS) {
    const amount = Math.min(remaining, bracket.limit - previousLimit);
    if (amount <= 0) break;
    tax += amount * bracket.rate;
    remaining -= amount;
    previousLimit = bracket.limit;
  }
  return tax;
}

function netFromGross(gross: number, dependents: number): number {
  return gross - calcInsurance(gross) - calcTax(gross, dependents);
}

function grossFromNet(targetNet: number, dependents: number): number {
  let low = 0;
  let high = 1_000_000_000;
  for (let i = 0; i < 80; i += 1) {
    const mid = (low + high) / 2;
    if (netFromGross(mid, dependents) < targetNet) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return Math.round((low + high) / 2);
}

export default function SalaryCalculatorClient() {
  const [mode, setMode] = useState<"gross-to-net" | "net-to-gross">(
    "gross-to-net",
  );
  const [amount, setAmount] = useState("20000000");
  const [dependents, setDependents] = useState(0);

  const parsedAmount = Number(amount) || 0;

  const result = useMemo(() => {
    const gross =
      mode === "gross-to-net"
        ? parsedAmount
        : grossFromNet(parsedAmount, dependents);
    const insurance = calcInsurance(gross);
    const tax = calcTax(gross, dependents);
    const net = gross - insurance - tax;
    const taxable = calcTaxableIncome(gross, dependents);
    return { gross, insurance, tax, net, taxable };
  }, [mode, parsedAmount, dependents]);

  return (
    <div className="cl-container space-y-6 py-6">
      <PageHero
        eyebrow="Công cụ tính lương"
        title="Tính lương Gross - Net"
        description="Ước tính thu nhập thực nhận sau khi trừ bảo hiểm bắt buộc và thuế thu nhập cá nhân. Kết quả mang tính tham khảo, áp dụng cho người lao động có hợp đồng lao động tại Việt Nam."
        icon={Calculator}
      >
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-ink-soft">
          <span className="rounded border border-line bg-white px-3 py-1">BHXH 8%</span>
          <span className="rounded border border-line bg-white px-3 py-1">BHYT 1,5%</span>
          <span className="rounded border border-line bg-white px-3 py-1">BHTN 1%</span>
          <span className="rounded border border-line bg-white px-3 py-1">
            Thuế TNCN lũy tiến
          </span>
        </div>
      </PageHero>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr]">
        {/* Form */}
        <section className="cl-card p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 ring-1 ring-line">
            <button
              type="button"
              onClick={() => setMode("gross-to-net")}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold transition",
                mode === "gross-to-net"
                  ? "bg-white text-brand shadow-sm ring-1 ring-line"
                  : "text-ink-soft hover:text-ink",
              )}
            >
              Gross → Net
            </button>
            <button
              type="button"
              onClick={() => setMode("net-to-gross")}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold transition",
                mode === "net-to-gross"
                  ? "bg-white text-brand shadow-sm ring-1 ring-line"
                  : "text-ink-soft hover:text-ink",
              )}
            >
              Net → Gross
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="salary-amount"
                className="mb-1.5 block text-sm font-medium text-ink-soft"
              >
                {mode === "gross-to-net"
                  ? "Lương Gross hàng tháng"
                  : "Lương Net mong muốn"}
              </label>
              <div className="relative">
                <Wallet className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                <input
                  id="salary-amount"
                  type="number"
                  min={0}
                  step={100000}
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className="w-full rounded-xl border border-line py-3 pl-11 pr-4 text-lg font-bold text-ink focus:border-brand focus:ring-2 focus:ring-brand/10 focus:outline-none"
                  placeholder="20000000"
                />
              </div>
              <p className="mt-1 text-[11px] text-muted">
                Nhập số tiền bằng VNĐ, ví dụ 20.000.000.
              </p>
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">
                Số người phụ thuộc
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setDependents((value) => Math.max(0, value - 1))
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink-soft transition hover:bg-sky"
                  aria-label="Giảm số người phụ thuộc"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-14 rounded-lg border border-line py-2.5 text-center text-base font-bold text-ink">
                  {dependents}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDependents((value) => Math.min(10, value + 1))
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink-soft transition hover:bg-sky"
                  aria-label="Tăng số người phụ thuộc"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <span className="text-xs text-muted">
                  Mỗi người giảm trừ 4,4 triệu
                </span>
              </div>
            </div>

            <div className="rounded-lg bg-sky p-4 text-xs leading-relaxed text-ink-soft">
              <p className="flex items-center gap-1.5 font-semibold">
                <Info className="h-3.5 w-3.5" /> Giả định tính toán
              </p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                <li>Mức lương cơ sở: {formatVnd(BASE_SALARY)}/tháng.</li>
                <li>
                  Trần đóng bảo hiểm: 20 lần lương cơ sở (
                  {formatVnd(INSURANCE_CAP)}).
                </li>
                <li>
                  Giảm trừ bản thân: {formatVnd(PERSONAL_DEDUCTION)}/tháng.
                </li>
                <li>
                  Người phụ thuộc: {formatVnd(DEPENDENT_DEDUCTION)}/người/tháng.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Kết quả */}
        <section className="space-y-4">
          <div className="rounded-2xl bg-brand p-6 text-white shadow-[0_10px_30px_rgba(8,102,217,0.18)] sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">
              <Wallet className="h-3.5 w-3.5" /> Thu nhập thực nhận
            </span>
            <p className="mt-3 text-3xl font-extrabold sm:text-4xl">
              {formatVnd(result.net)}
            </p>
            <p className="mt-1 text-xs text-white/80">/ tháng</p>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/20 pt-4 text-xs">
              <div>
                <p className="text-white/80">Lương Gross</p>
                <p className="mt-0.5 text-sm font-bold">
                  {formatVnd(result.gross)}
                </p>
              </div>
              <div>
                <p className="text-white/80">Thu nhập chịu thuế</p>
                <p className="mt-0.5 text-sm font-bold">
                  {formatVnd(result.taxable)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="cl-card p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-muted">
                <ShieldCheck className="h-4 w-4 text-brand" /> Bảo hiểm bắt buộc
              </div>
              <p className="mt-1.5 text-lg font-bold text-ink">
                {formatVnd(result.insurance)}
              </p>
              <p className="text-[11px] text-muted">
                10,5% (BHXH 8% + BHYT 1,5% + BHTN 1%)
              </p>
            </div>

            <div className="cl-card p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-muted">
                <Receipt className="h-4 w-4 text-rose-500" /> Thuế TNCN
              </div>
              <p className="mt-1.5 text-lg font-bold text-ink">
                {formatVnd(result.tax)}
              </p>
              <p className="text-[11px] text-muted">
                Theo biểu thuế lũy tiến từng phần
              </p>
            </div>
          </div>

          <div className="cl-card p-5">
            <h2 className="text-sm font-bold text-ink">
              Biểu thuế lũy tiến (tháng)
            </h2>
            <div className="mt-3 space-y-1.5">
              {BRACKETS.map((bracket, index) => (
                <div
                  key={bracket.rate}
                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs odd:bg-canvas"
                >
                  <span className="text-ink-soft">
                    Bậc {index + 1}:{" "}
                    {index === 0
                      ? "đến 5 triệu"
                      : bracket.limit === Number.POSITIVE_INFINITY
                        ? "trên 80 triệu"
                        : `${(BRACKETS[index - 1].limit / 1_000_000).toLocaleString("vi-VN")} - ${(bracket.limit / 1_000_000).toLocaleString("vi-VN")} triệu`}
                  </span>
                  <span className="font-semibold text-ink">
                    {bracket.rate * 100}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="cl-card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-xs text-muted">
          Bạn muốn biết mức lương thị trường cho vị trí của mình? Xem các tin
          tuyển dụng đang mở.
        </p>
        <div className="flex gap-2">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-strong"
          >
            Xem việc làm <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/career-guide"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-sky"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Cẩm nang
          </Link>
        </div>
      </div>
    </div>
  );
}
